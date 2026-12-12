package com.songdiary.app;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InterruptedIOException;
import java.io.OutputStream;

/** Only a single, completed file staged by the manual backup flow can be exported. */
final class BackupDocument {
    private BackupDocument() {}

    static File staged(File cache, String token) throws IOException {
        if (token == null || !token.matches("[a-f0-9]{32}")) throw new IOException("Invalid backup token");
        File file = new File(new File(cache.getCanonicalFile(), "backup-transfer"), token);
        if (!file.equals(file.getCanonicalFile())) throw new IOException("Invalid backup path");
        return file;
    }

    static void copy(File file, long expected, OutputStream out) throws IOException {
        if (out == null || expected <= 0 || file.length() != expected) throw new IOException("Incomplete backup");
        try (InputStream in = new FileInputStream(file)) {
            byte[] buffer = new byte[64 * 1024];
            long remaining = expected;
            while (remaining > 0) {
                if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException();
                int n = in.read(buffer, 0, (int) Math.min(remaining, buffer.length));
                if (n < 0) throw new IOException("Short backup");
                out.write(buffer, 0, n);
                remaining -= n;
            }
            if (in.read() != -1) throw new IOException("Backup changed");
            out.flush();
        }
    }
}
