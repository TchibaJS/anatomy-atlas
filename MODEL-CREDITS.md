# Anatomy model credits

## Male anatomy sources

### Brain atlas

The original v5 atlas credits [Brain Atlas](https://ssrpw2.github.io/brain-atlas/) (`brain-atlas-main.zip`) as an adaptation of [BodyParts3D](https://lifesciencedb.jp/bp3d/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Required database credit: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". Its 89 selected meshes were converted to GLB, scaled and aligned for display, and made selectable. The source page and [BodyParts3D license statement](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) should accompany the adapted model.

### Organ atlas

The male organ model was converted from `Z-Anatomy.zip` in the [Z-Anatomy human model repository](https://github.com/Z-Anatomy/Models-of-human-anatomy). Z-Anatomy credits Gauthier Kervyn, Marcin Zielinski, and Kousaku Okubo / BodyParts3D, and states that its content is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The atlas converts the source geometry into a browser-viewable GLB and groups structures by system.

The original v5 atlas attribution also identifies kidney meshes credited to Lissie Cowley under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Those meshes should be treated as noncommercial unless separately cleared.

### Other male models

The seven remaining archives correspond to [Open3DModel](https://anatomytool.org/open3dmodel), a project based on BodyParts3D and Z-Anatomy. The upper-limb and lower-limb entries in the preserved catalogue have **1,368,260** and **1,302,531** triangles respectively, matching an independent inspection of those Open3DModel packs. The other archive names match the published Open3DModel pack titles. Original ZIP files were not retained, so exact binary identity cannot be verified. The published item records identify CC BY-SA licensing; preserve the [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) terms and credits for these model adaptations.

| Atlas model | Preserved archive name | Source record |
| --- | --- | --- |
| Colored skull base | `colored-skull-base-blender.zip` | [Open3DModel – Coloured skull base](https://edusources.nl/en/materials/oai:anatomytool.org:63928) |
| Exploded skull | `exploded-view-skull-blender.zip` | [Open3DModel – Exploded view skull](https://edusources.nl/en/materials/oai:anatomytool.org:63926) |
| Hand | `hand-blender.zip` | [Open3DModel – Hand and wrist](https://anatomytool.org/open3dmodel) |
| Lower limb | `lower-limb-blender.zip` | [Open3DModel – Lower limb](https://anatomytool.org/content/open3dmodel-lower-limb-english-labels) |
| Colored skull | `overview-colored-skull-blender.zip` | [Open3DModel – Coloured skull](https://edusources.nl/en/materials/oai:anatomytool.org:63899) |
| Skeleton | `overview-skeleton-blender.zip` | [Open3DModel – Skeleton](https://edusources.nl/en/materials/oai:anatomytool.org:63902) |
| Upper limb | `upper-limb-blender.zip` | [Open3DModel – Upper limb](https://anatomytool.org/content/open3dmodel-upper-limb-english-labels) |

Credits in the source records: Open3D Project; Jan Kooloos, Marco DeRuiter, George J.R. Maat, Andreas Herrler, Matty Spinder, Ronald Bleys, Eungyeol Lee, Emily Fong, Emily Lowes, Daniël Jansma, and contributors, as applicable to each pack. See the linked item records for each model's full roster. This atlas converted the supplied Blender anatomy to GLB with selectable structure metadata, layer views, and display alignment. The source geometry remains under its source license. The converted GLBs contain embedded images and textures; the Open3DModel texture rights need separate confirmation before any commercial use. Treat this release as noncommercial educational use.

## Female anatomy sources

The current atlas offers separate male and female anatomy views. The female view uses the following sources. The converted female GLB files are packaged into smaller pieces for the GitHub Pages build; the original downloaded archives are not required to run the viewer.

## HuBMAP Human Reference Atlas

Kristen Browne and Heidi Schlehlein, *3D Reference Organ Set for Female*, v1.10 (updated from v1.5), from the HuBMAP Human Reference Atlas 3D Reference Object Library. Based on the Visible Human Female reference anatomy. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Source: [Human Reference Atlas 3D Reference Library](https://humanatlas.io/3d-reference-library). This project filters the source meshes into selectable viewer structures, excludes its skeletal meshes in favor of the individually named BoneHub skeleton, and displays the supplied female structures in their original coordinate system.

## BoneHub female skeleton

Alavi, S. H., and Asseln, M. (2026). *visible-human-3d-models* [Dataset]. [https://doi.org/10.57967/hf/10464](https://doi.org/10.57967/hf/10464). Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Source: [BoneHub Educational Atlas](https://bonehub.github.io/Educational-Atlas/). Female STL meshes were converted to GLB and aligned to the female reference anatomy.

## Visible Human Female lower-limb models

Andreassen, T. E., Hume, D. R., Hamilton, L. D., Walker, K. E., Higinbotham, S. E., and Shelburne, K. B. (2023). “Three Dimensional Lower Extremity Musculoskeletal Geometry of the Visible Human Female and Male.” *Scientific Data*, 10, 34. [https://doi.org/10.1038/s41597-022-01905-2](https://doi.org/10.1038/s41597-022-01905-2). Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Source: [University of Denver Visible Human Female dataset](https://digitalcommons.du.edu/visiblehuman/1/). Left lower-limb muscles and connective tissues were converted from STL to GLB and aligned to the female reference anatomy.

## Changes made to the source data

- Converted female anatomy from GLB/STL assets for browser use and selectable structure metadata.
- Registered the BoneHub and University of Denver STL coordinate frames against the female reference anatomy.
- The atlas now switches between separate male and female views instead of showing a combined split view.
- The downloaded archives do not include female torso or upper-limb muscle models. Those areas are not filled with male muscle geometry.


## Bilateral female muscle update

The Visible Human Female final STL set now supplies 38 left and 38 right hip/lower-limb muscles. Right muscles use their original segmentations, not mirrored substitutes. The skeleton and existing left muscles were preserved. Right-side source geometry uses a corrected lateral coordinate frame and rigid registration against the existing right femur. This registration is an approximation across the supplied source representations. Upper-body muscle coverage remains incomplete.
