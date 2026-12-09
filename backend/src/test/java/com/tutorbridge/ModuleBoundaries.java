package com.tutorbridge;

import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideOutsideOfPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

import com.tngtech.archunit.lang.ArchRule;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** The dependency table from docs/context/module-map.md, as ArchUnit rules. */
final class ModuleBoundaries {

    static final Map<String, Set<String>> ALLOWED = Map.of(
            "platform", Set.of(),
            "identity", Set.of("platform"),
            "classes", Set.of("identity", "platform"),
            "materials", Set.of("classes", "identity", "platform"),
            "learning", Set.of("materials", "classes", "identity", "platform"),
            "privacy", Set.of("materials", "learning", "classes", "identity", "platform"));

    /**
     * Packages inside a module that two people build in parallel (Đính, 04/12/2026, docs/plan/lat-2-ke-hoach.md).
     * Each talks to its siblings only through {@code <module>.<package>.api}, and they form no cycle.
     * The same holds for other modules.
     */
    static final Map<String, Set<String>> PACKAGES = Map.of(
            "materials", Set.of("source", "access", "planning", "worker"));

    private ModuleBoundaries() {}

    static List<ArchRule> rulesFor(String root) {
        List<ArchRule> rules = new ArrayList<>();
        for (var module : ALLOWED.entrySet()) {
            String name = module.getKey();
            for (String other : ALLOWED.keySet()) {
                if (!other.equals(name) && !module.getValue().contains(other)) {
                    rules.add(noClasses().that().resideInAPackage(root + "." + name + "..")
                            .should().dependOnClassesThat().resideInAPackage(root + "." + other + "..")
                            .allowEmptyShould(true));
                }
            }
            // "..internal.." at any depth, so materials.source.internal is as closed as materials.internal.
            rules.add(noClasses().that().resideOutsideOfPackage(root + "." + name + "..")
                    .should().dependOnClassesThat()
                    .resideInAnyPackage(root + "." + name + "..internal..", root + "." + name + "..web..")
                    .allowEmptyShould(true));
        }
        for (var module : PACKAGES.entrySet()) {
            String base = root + "." + module.getKey();
            for (String pkg : module.getValue()) {
                // Only the api package is open: not internal, not web, nor any other sub-package.
                rules.add(noClasses().that().resideOutsideOfPackage(base + "." + pkg + "..")
                        .should().dependOnClassesThat(resideInAPackage(base + "." + pkg + "..")
                                .and(resideOutsideOfPackage(base + "." + pkg + ".api..")))
                        .allowEmptyShould(true));
            }
            rules.add(slices().matching(base + ".(*)..").should().beFreeOfCycles().allowEmptyShould(true));
        }
        return rules;
    }
}
