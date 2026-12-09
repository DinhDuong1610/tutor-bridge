package com.tutorbridge.identity.internal;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

/** #12 Q1: evidence bytes need a configured directory; the app does not fall back to its working directory. */
class EvidenceStorePropertiesTest {

    @Test
    void the_app_refuses_to_start_without_a_directory() {
        for (String missing : new String[] {null, "", "  "}) {
            assertThatThrownBy(() -> new EvidenceStoreProperties(missing))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("TB_EVIDENCE_DIR");
        }
    }
}
