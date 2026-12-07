# Anatomy model credits

## Male anatomy sources

The male organ model was converted from `Z-Anatomy.zip` in the [Z-Anatomy human model repository](https://github.com/Z-Anatomy/Models-of-human-anatomy). Z-Anatomy credits Gauthier Kervyn, Marcin Zielinski, and Kousaku Okubo / BodyParts3D, and states that its content is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The atlas converts the source geometry into a browser-viewable GLB and groups structures by system.

The exact repository and license records for the separate brain, skull, limb, hand, and skeleton archives have not yet been confirmed. Review those records before publicly publishing the repository or site.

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
