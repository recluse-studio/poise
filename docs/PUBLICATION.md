# Taking Poise public

Keep this edition private. It contains the studio’s working library, original art, an earlier film, project references and historical evidence. A public launch needs a separate selection of material and an explicit permission to use it. This is a release recommendation for US counsel to review.

## Choose the offer

Publish a small public demonstration first. Let a visitor try the tile, place the diamond, recover and read one chapter. Use a separate repository with a clean history. Keep this repository as the private source. GitHub makes a public repository and its Actions history visible, and other users can fork it. Changing visibility later cannot recall public copies. [GitHub explains what changes with visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).

| Material | Recommended treatment before a public launch |
| --- | --- |
| Name, studio spider and visual identity | Reserve the brand. Approve a short policy for factual compatibility claims, attribution and endorsement. |
| Runtime code, command-line tool and sample projects | If broad reuse is the goal, consider an explicit permissive code license such as MIT after review of ownership and dependencies. If access is to be paid, issue commercial terms and publish only the demo. |
| The 29 vector drawings, atlas and other art | Decide which exact assets applications may bundle and whether editing, sublicensing or resale of the asset pack is allowed. Give adopters clear run-time redistribution rights for anything the public sample requires. |
| Book, teaching plates and film | Keep the unabridged edition private. Clear text, references, image, recording and music rights individually for any public selection. |
| Research, operational records and earlier product material | Leave private. Publish a checked bibliography and approved examples. |

A public GitHub repository alone does not grant a general open-source license. [GitHub’s licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) distinguishes those rights. The current rights notice reserves the private edition. It is not a public SDK license.

## Protect the work

1. Confirm the legal owner, author credits and contributor assignments. Preserve dated sources, sketches, agreements and release hashes. Have counsel assess copyright registration for the eligible software, illustrations and writing. The US Copyright Office distinguishes protectable expression from functional logic and system design in [Circular 61](https://www.copyright.gov/circs/circ61.pdf). Exposing the interaction rules also exposes ideas others can study.
2. Clear **Poise** and any associated mark for the intended goods, services and territories before investing in a public identity. Check similar names, relevant registries, common-law usage, software packages and domains. Decide whether to file only after review. No clearance or registration is claimed. See the USPTO’s [trademark overview](https://www.uspto.gov/trademarks/basics/what-trademark) and [clearance guidance](https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks).
3. Audit the complete distribution. The HTML embeds the research library. Swift carries it as a resource. Godot compresses it inside a script. The portable executable, Python wheel and synced copies carry the same material. A public build must replace those payloads before packaging. Review every decompressed archive, installer, screenshot, PDF, font, name, path, source link and log. Preserve the [third-party terms](../NOTICE.md).
4. Build from an allowlist of cleared inputs in an empty checkout. Regenerate the book, native resources, CLI and archive hashes there. Use a separate public package configuration. Check the new repository, organization access, names, release signing, contact address and contribution terms. Identify the exact revision and permissions for each component.
5. Rehearse installation from that archive with no studio access. Test the wordless entry with first-time users and with screen readers on real hardware. Review the resulting contents and terms with the owner before making any part public. Keep the private release unchanged.

A public demo, a public repository and a license for other studios to ship Poise are separate decisions.
