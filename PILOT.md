# Independent developer trial

Proposed participants: one GIS engineer, one planning researcher and one JavaScript developer unfamiliar with this project. Record each attempt separately. Participation and feedback are voluntary. Use synthetic data only.

1. Extract the package. Note Node version, platform, time to first working result and any setup problems. Run npm test. Expect 75 checks.
2. Run the geometry example. Expect roughly 464 square metres. Remove the closing coordinate in a copy and confirm the invalid ring is rejected.
3. Run the locality example. Two fictional jurisdictions share a bilingual alias. Expect ambiguity. Add the same district and tahasil to both inputs and confirm a single directory candidate remains unverified.
4. Run the plans example. Compare plot 2 with 2(p), a 9 to 12 metre proposal and a draft missing final publication. Check that the outputs preserve uncertainty.
5. Create a new synthetic example without instructions. Note which inputs or warnings are confusing.

Stop release for a privacy leak, a silent scope mismatch or a result presented as verified when evidence is missing. Reproduce each report, fix it and rerun the affected checks. Record dissenting feedback and unresolved limitations.

Feedback template: date, role, runtime, task, observed result, expected result, reproduction, severity, proposed change, retest outcome. Never include personal records. Only attribute testimonials with permission.
