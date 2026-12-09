package com.tutorbridge;

import static org.assertj.core.api.Assertions.assertThat;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;

class ArchitectureTest {

    @Test
    void production_code_respects_module_boundaries() {
        JavaClasses classes = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("com.tutorbridge");

        for (var rule : ModuleBoundaries.rulesFor("com.tutorbridge")) {
            rule.check(classes);
        }
    }

    @Test
    void rules_reject_a_reverse_dependency_and_an_internal_access() {
        JavaClasses fixture = new ClassFileImporter().importPackages("com.tutorbridge.archfixture");

        var violations = ModuleBoundaries.rulesFor("com.tutorbridge.archfixture").stream()
                .map(rule -> rule.evaluate(fixture))
                .filter(result -> result.hasViolation())
                .flatMap(result -> result.getFailureReport().getDetails().stream())
                .toList();

        assertThat(violations)
                .anyMatch(detail -> detail.contains("identity.api.ReverseCall")
                        && detail.contains("classes.internal.ClassService"))
                .anyMatch(detail -> detail.contains("classes.internal.ClassService")
                        && detail.contains("identity.internal.AccountStore"));
    }

    /** #330: the four packages of materials (Đính, 04/12/2026) and internal packages below the top level. */
    @Test
    void rules_close_the_materials_packages_and_nested_internal_packages() {
        JavaClasses fixture = new ClassFileImporter().importPackages("com.tutorbridge.archfixture");

        var details = ModuleBoundaries.rulesFor("com.tutorbridge.archfixture").stream()
                .map(rule -> rule.evaluate(fixture))
                .filter(result -> result.hasViolation())
                .flatMap(result -> result.getFailureReport().getDetails().stream())
                .toList();

        assertThat(details)
                .as("a sibling package reaches into source.internal")
                .anyMatch(detail -> detail.contains("planning.internal.PlanService")
                        && detail.contains("source.internal.SourceStore"))
                .as("a sibling package uses a part of source that is not its api")
                .anyMatch(detail -> detail.contains("planning.internal.PlanService")
                        && detail.contains("source.util.SourceHelper"))
                .as("another module reaches into an internal package one level down")
                .anyMatch(detail -> detail.contains("learning.internal.LessonService")
                        && detail.contains("classes.offers.internal.OfferStore"))
                .as("another module reaches into the internal package of one part of materials")
                .anyMatch(detail -> detail.contains("learning.internal.LessonService")
                        && detail.contains("source.internal.SourceStore"))
                .as("source and access depend on each other")
                .anyMatch(detail -> detail.contains("Cycle detected")
                        && detail.contains("source.api.SourceApi") && detail.contains("access.api.AccessApi"))
                .as("a sibling package may use source.api")
                .noneMatch(detail -> detail.contains("planning.internal.PlanService")
                        && detail.contains("source.api.SourceApi"));
    }
}
