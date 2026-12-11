package com.tutorbridge.platform.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tutorbridge.platform.api.ObjectStore;
import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** The local ObjectStore on its own: limits, staging cleanup, and keys that could leave the directory. */
class LocalObjectStoreTest {

    @TempDir
    Path dir;

    private LocalObjectStore store() {
        return new LocalObjectStore(dir, "test.dir");
    }

    private long staged() throws Exception {
        try (var files = Files.list(dir.resolve("tmp"))) {
            return files.count();
        }
    }

    /** #330: each module's orphan sweep lists only its own store, so it never sees another module's bytes. */
    @Test
    void two_stores_in_two_directories_do_not_see_each_others_keys() throws Exception {
        ObjectStore evidence = ObjectStore.local(dir.resolve("evidence"), "test.evidence");
        ObjectStore materials = ObjectStore.local(dir.resolve("materials"), "test.materials");
        String key = UUID.randomUUID().toString();
        try (ObjectStore.Staged staged = materials.stage(new ByteArrayInputStream(new byte[] {1}), 1)) {
            staged.commit(key);
        }
        Instant later = Instant.now().plusSeconds(60);
        try (var evidenceKeys = evidence.keysWrittenBefore(later);
                var materialKeys = materials.keysWrittenBefore(later)) {
            assertThat(evidenceKeys).isEmpty();
            assertThat(materialKeys).containsExactly(key);
        }
        assertThat(evidence.exists(key)).isFalse();
        evidence.delete(key);
        assertThat(materials.exists(key)).isTrue();
    }

    @Test
    void a_directory_that_cannot_be_created_names_the_setting_not_the_path() throws Exception {
        Path file = Files.writeString(dir.resolve("a-file"), "x");
        assertThatThrownBy(() -> ObjectStore.local(file.resolve("store"), "tutorbridge.test.dir"))
                .hasMessage("tutorbridge.test.dir is not writable");
    }

    @Test
    void reading_stops_one_byte_past_the_limit_and_closing_removes_the_staged_bytes() throws Exception {
        LocalObjectStore store = store();
        var body = new ByteArrayInputStream(new byte[1000]);
        try (ObjectStore.Staged staged = store.stage(body, 10)) {
            assertThat(staged.size()).isEqualTo(11);
            assertThat(staged()).isEqualTo(1);
        }
        assertThat(body.available()).isEqualTo(989);
        assertThat(staged()).isZero();
    }

    @Test
    void commit_moves_the_bytes_and_replaces_what_was_there() throws Exception {
        LocalObjectStore store = store();
        String key = UUID.randomUUID().toString();
        for (byte value : new byte[] {1, 2}) {
            try (ObjectStore.Staged staged = store.stage(new ByteArrayInputStream(new byte[] {value}), 1)) {
                staged.commit(key);
            }
        }
        assertThat(Files.readAllBytes(dir.resolve("objects").resolve(key))).containsExactly(2);
        assertThat(staged()).isZero();
        assertThat(store.exists(key)).isTrue();
        try (var bytes = store.open(key)) {
            assertThat(bytes.readAllBytes()).containsExactly(2);
        }
        String never = UUID.randomUUID().toString();
        assertThat(store.exists(never)).isFalse();
        assertThatThrownBy(() -> store.open(never)).isInstanceOf(java.nio.file.NoSuchFileException.class);
    }

    /**
     * A java.io stream opens without FILE_SHARE_DELETE, so on Windows the target cannot be replaced while
     * it is held: the same AccessDeniedException two concurrent PUTs of one upload ran into. Elsewhere
     * the move just replaces the file, and the outcome checked here is the same.
     */
    @Test
    void a_commit_onto_a_held_object_with_the_same_bytes_keeps_it_and_drops_the_staged_copy() throws Exception {
        LocalObjectStore store = store();
        String key = UUID.randomUUID().toString();
        try (ObjectStore.Staged staged = store.stage(new ByteArrayInputStream(new byte[] {7, 7}), 2)) {
            staged.commit(key);
        }
        try (var held = new java.io.FileInputStream(dir.resolve("objects").resolve(key).toFile());
                ObjectStore.Staged again = store.stage(new ByteArrayInputStream(new byte[] {7, 7}), 2)) {
            assertThat(held.read()).isEqualTo(7);
            again.commit(key);
            assertThat(staged()).isZero();
        }
        assertThat(Files.readAllBytes(dir.resolve("objects").resolve(key))).containsExactly(7, 7);
    }

    @Test
    void a_commit_onto_a_held_object_with_other_bytes_still_fails_on_windows() throws Exception {
        org.junit.jupiter.api.Assumptions.assumeTrue(System.getProperty("os.name").startsWith("Windows"));
        LocalObjectStore store = store();
        String key = UUID.randomUUID().toString();
        try (ObjectStore.Staged staged = store.stage(new ByteArrayInputStream(new byte[] {1}), 1)) {
            staged.commit(key);
        }
        try (var held = new java.io.FileInputStream(dir.resolve("objects").resolve(key).toFile())) {
            assertThat(held.read()).isEqualTo(1);
            try (ObjectStore.Staged other = store.stage(new ByteArrayInputStream(new byte[] {2}), 1)) {
                assertThatThrownBy(() -> other.commit(key)).isInstanceOf(java.nio.file.FileSystemException.class);
            }
            assertThat(staged()).isZero();
        }
        assertThat(Files.readAllBytes(dir.resolve("objects").resolve(key))).containsExactly(1);
    }

    @Test
    void a_key_this_service_did_not_mint_is_refused() throws Exception {
        LocalObjectStore store = store();
        for (String key : new String[] {"../escape", "..\\escape", "/abs", "a", UUID.randomUUID() + "/x",
            UUID.randomUUID().toString().toUpperCase()}) {
            try (ObjectStore.Staged staged = store.stage(new ByteArrayInputStream(new byte[] {1}), 1)) {
                assertThatThrownBy(() -> staged.commit(key)).isInstanceOf(IllegalArgumentException.class);
            }
            assertThatThrownBy(() -> store.open(key)).isInstanceOf(IllegalArgumentException.class);
            assertThatThrownBy(() -> store.exists(key)).isInstanceOf(IllegalArgumentException.class);
        }
        try (var files = Files.list(dir.resolve("objects"))) {
            assertThat(files).isEmpty();
        }
        assertThat(Files.exists(dir.resolve("escape"))).isFalse();
    }
}
