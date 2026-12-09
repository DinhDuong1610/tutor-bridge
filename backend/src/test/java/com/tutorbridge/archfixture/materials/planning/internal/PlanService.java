package com.tutorbridge.archfixture.materials.planning.internal;

import com.tutorbridge.archfixture.materials.source.api.SourceApi;
import com.tutorbridge.archfixture.materials.source.internal.SourceStore;
import com.tutorbridge.archfixture.materials.source.util.SourceHelper;

public class PlanService {
    SourceApi allowedThroughTheSiblingApi = null;
    SourceStore siblingPackageButInternal = new SourceStore();
    SourceHelper siblingPackageButNotItsApi = new SourceHelper();
}
