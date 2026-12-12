package com.songdiary.app;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;
import static org.junit.Assert.assertTrue;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InterruptedIOException;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.security.MessageDigest;
import java.util.Random;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class BackupDocumentTest {
    @Rule public TemporaryFolder cache = new TemporaryFolder();

    private File staged() throws IOException {
        cache.newFolder("backup-transfer");
        return BackupDocument.staged(cache.getRoot(), "12345678901234567890abcdef123456");
    }

    @Test public void onlyStagedNamesAreAllowed() throws Exception {
        for (String token : new String[]{ null, "", "../share/audio", "/sdcard/backup.zip",
                                          "12345678901234567890abcdef123456.part" }) {
            assertThrows(IOException.class, () -> BackupDocument.staged(cache.getRoot(), token));
        }
    }

    @Test public void copiesInBoundedChunksIncludingLastPartialChunk() throws Exception {
        File source = staged(), document = cache.newFile("synthetic.zip");
        int length = 32 * 1024 * 1024 + 7;
        byte[] chunk = new byte[64 * 1024];
        MessageDigest expected = MessageDigest.getInstance("SHA-256");
        Random synthetic = new Random(421);
        try (FileOutputStream out = new FileOutputStream(source)) {
            for (int offset = 0; offset < length; offset += chunk.length) {
                synthetic.nextBytes(chunk);
                int count = Math.min(length - offset, chunk.length);
                expected.update(chunk, 0, count);
                out.write(chunk, 0, count);
            }
        }
        try (OutputStream out = new FileOutputStream(document) {
            @Override public void write(byte[] buffer, int offset, int count) throws IOException {
                assertTrue(buffer.length <= 64 * 1024);
                super.write(buffer, offset, count);
            }
        }) {
            BackupDocument.copy(source, length, out);
        }
        assertEquals(length, document.length());
        MessageDigest actual = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(document)) {
            int count;
            while ((count = in.read(chunk)) != -1) actual.update(chunk, 0, count);
        }
        assertArrayEquals(expected.digest(), actual.digest());
    }

    @Test public void rejectsIncompleteSourceAndDisconnectedOrInterruptedWrites() throws Exception {
        File source = staged();
        try (RandomAccessFile f = new RandomAccessFile(source, "rw")) { f.setLength(128 * 1024); }
        OutputStream fail = new OutputStream() {
            @Override public void write(int b) throws IOException { throw new IOException("USB removed"); }
        };
        assertThrows(IOException.class, () -> BackupDocument.copy(source, source.length() + 1, fail));
        IOException e = assertThrows(IOException.class, () -> BackupDocument.copy(source, source.length(), fail));
        assertEquals("USB removed", e.getMessage());
        try {
            Thread.currentThread().interrupt();
            assertThrows(InterruptedIOException.class, () -> BackupDocument.copy(source, source.length(), fail));
        } finally {
            Thread.interrupted();
        }
        assertEquals(128 * 1024, source.length());
    }
}
