package com.tutorbridge.identity.internal;

import com.tutorbridge.platform.api.ObjectStore;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties({IdentityProperties.class, VerificationMailProperties.class,
        EvidenceStoreProperties.class})
class IdentityConfig {

    /** Evidence bytes in their own directory: {@link EvidenceCleanup} deletes every key it does not know. */
    @Bean
    @EvidenceStore
    ObjectStore evidenceObjectStore(EvidenceStoreProperties properties) {
        return ObjectStore.local(properties.root(), "tutorbridge.identity.evidence.dir");
    }
}
