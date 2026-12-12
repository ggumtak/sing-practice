"""Analyze only the synthetic captures produced by continuity.cjs. Requires ffmpeg and numpy."""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np

root = Path(sys.argv[1])
rate = 48000
block = rate // 100
x = np.memmap(root/'source.f32', mode='r', dtype='<f4')


def match(y, start):
    """Follow the unique noise sequence. Reacquire around a mismatch or the deliberate pause."""
    def locate(i, prediction):
        clip = y[i:i+block]
        if not np.any(clip):
            return None
        left = max(0, prediction - rate // 2)
        right = min(len(x), prediction + 2*rate + block)
        if right-left < block:
            return None
        # A tone alone could match the wrong beep. Require the sample-level noise signature.
        where = left + int(np.correlate(x[left:right], clip, mode='valid').argmax())
        if np.corrcoef(x[where:where+block], clip)[0, 1] >= .80:
            return where-i
        return None

    n = len(y)//block
    runs, invalid = [], []
    i, offset = 0, start
    while i < n:
        if not runs:
            found = locate(i*block, offset+i*block)
            if found is None:
                invalid.append(i)
                i += 1
                continue
            offset = found
            runs.append([i,offset])
        # Check each full 10 ms window at this exact integer sample offset.
        size = min(100, n-i, (len(x)-offset)//block-i)
        if size <= 0:
            raise ValueError('reference too short')
        a = x[offset+i*block:offset+(i+size)*block].reshape(size,block)
        b = y[i*block:(i+size)*block].reshape(size,block)
        rho = (a*b).sum(axis=1)/np.sqrt((a*a).sum(axis=1)*(b*b).sum(axis=1)+1e-15)
        bad = np.flatnonzero(rho < .80)
        if not len(bad):
            i += size
            continue
        i += int(bad[0])
        found = locate(i*block, offset+i*block)
        if found is None or found == offset:
            invalid.append(i)
        else:
            offset = found
            runs.append([i,offset])
        i += 1
    return runs, invalid


def analyze(file, control):
    info = json.loads(file.with_suffix('.json').read_text())
    meta = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0',
        '-show_entries','stream=codec_name,sample_rate,time_base,duration:packet=pts','-of','json',file]))
    stream = meta['streams'][0]
    assert stream['time_base']=='1/48000' and int(stream['sample_rate'])==rate
    pts = np.array([p['pts'] for p in meta['packets']])
    y = np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',file,
        '-ac','1','-f','f32le','-']),'<f4')
    events = info['events']
    a,b,c,d = [round(rate*(e['source']-info['origin'])) for e in events]
    wall = sum(events[i+1]['wall']-events[i]['wall'] for i in (0,2))
    with file.open('rb') as f:
        # Chromium MP4 OpusSpecificBox: version, channels, big-endian pre-skip.
        header = f.read(4096)
        begin = header.index(b'dOps')+6
        pre_skip = int.from_bytes(header[begin:begin+2],'big')
    runs, invalid = match(y,a)
    if control:
        # Positive controls on this same decoded waveform. Gaps, repeats and silence
        # must be detectable independently of file size and declared duration.
        q = rate
        gap = q//10
        for delta in [gap, -gap]:
            r,_ = match(np.r_[y[:q],y[q+delta:q*2-gap]],a)
            assert r[1][1]-r[0][1]==delta, r
        _,bad = match(np.r_[y[:q],np.zeros(gap,'<f4'),y[q+gap:q*2-gap]],a)
        assert len(bad)>=10
    jumps = [[i*10, off-last[1]] for last,(i,off) in zip(runs,runs[1:])]
    # A single shift near the requested pause should account for the skipped source interval.
    pause = min(jumps,key=lambda j:abs(j[0]-(b-a)/48)) if jumps else None
    def ms(frames):
        return round(float(frames)/48,3)
    # No blanket pass for unknown audio or for either recording boundary.
    interior = (len(jumps)==1 and abs(pause[0]-ms(b-a)) < 150
                and abs(ms(pause[1]-(c-b))) < 60
                and all(abs(i*10-pause[0])<=10 for i in invalid))
    return dict(name=file.stem,codec=stream['codec_name'],preSkip=pre_skip,interiorOnly=interior,wallMs=round(wall,2),
        sourceMs=ms(b-a+d-c),ui=info['ui'],savedSec=info['saved'],bytes=info['bytes'],
        chunks=len(info['chunks']),packets=len(pts),firstPtsMs=ms(pts[0]),lastPtsMs=ms(pts[-1]),
        streamDurationMs=round(float(stream['duration'])*1000,3),maxPtsStepMs=ms(np.diff(pts).max()),
        nonIncreasingPts=int((np.diff(pts)<=0).sum()),pcmMs=ms(len(y)),
        startTrimMs=ms(runs[0][1]-a),endTrimMs=ms(d-len(y)-runs[-1][1]),
        pauseMs=ms(c-b),pauseShiftMs=ms(pause[1]) if pause else None,
        shiftsAtMsAndSamples=jumps,unmatched10ms=invalid,windows=len(y)//block,
        samplesAfterLastWindow=len(y)%block,events=events)


if __name__=='__main__':
    files = sorted(root.glob('*.mp4'))
    assert len(files)==6
    results = [analyze(file,idx==0) for idx,file in enumerate(files)]
    for result in results:
        print(json.dumps(result),flush=True)
    if not all(r['interiorOnly'] for r in results):
        sys.exit('Unexplained sequence discontinuity')
