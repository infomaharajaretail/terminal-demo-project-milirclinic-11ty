# Treatment Data Mapping Report (V1 -> V2)

V2 `src/_data/services.json` remains the master treatment database.
V1 fields merged where non-redundant: `id`, `enabled`, `specialty`, `image`, `imageAlt`,
`imageWidth`, `imageHeight`, `imageLoading`.

V1 records: 33 | V2 records: 33 | Merged: 33
Slug reconciliation: V1 `prp-gfc-treatment` -> V2 `prp-gfc-hair-treatment`
All 33 services set enabled:true (preserves V2 published state).
Local images copied to src/images/treatments/: 8 unique file(s).

| V2 slug | V1 source | status | image | enabled | specialty |
|---|---|---|---|---|---|
| `chemical-peels` | `chemical-peels` | merged + image | images/treatments/chemical-peeling.webp | true | Dermatology|
| `laser-treatments` | `laser-treatments` | merged + image | images/treatments/laser-hair-removal.webp | true | Dermatology|
| `laser-hair-reduction` | `laser-hair-reduction` | merged + image | images/treatments/laser-hair-removal.webp | true | Dermatology|
| `botox` | `botox` | merged + image | images/treatments/hydrafacial.webp | true | Dermatology|
| `pico-laser` | `pico-laser` | merged + image | images/treatments/pico-laser-carbon-peel.webp | true | Dermatology|
| `q-switched-laser` | `q-switched-laser` | merged + image | images/treatments/tattoo-mole-removal.webp | true | Dermatology|
| `dermal-fillers` | `dermal-fillers` | merged + image | images/treatments/microneedling.webp | true | Dermatology|
| `skin-boosters` | `skin-boosters` | merged + image | images/treatments/gfc-hair-therapy.webp | true | Dermatology|
| `exosome-treatments` | `exosome-treatments` | merged + image | images/treatments/prp-hair-treatment.webp | true | Dermatology|
| `mole-removal` | `mole-removal` | merged + image | images/treatments/tattoo-mole-removal.webp | true | Dermatology|
| `tattoo-removal` | `tattoo-removal` | merged + image | images/treatments/tattoo-mole-removal.webp | true | Dermatology|
| `hydrafacial` | `hydrafacial` | merged + image | images/treatments/hydrafacial.webp | true | Dermatology|
| `microneedling` | `microneedling` | merged + image | images/treatments/microneedling.webp | true | Dermatology|
| `prp-gfc-hair-treatment` | `prp-gfc-treatment` | merged + image | images/treatments/prp-hair-treatment.webp | true | Dermatology|
| `hair-boosters` | `hair-boosters` | merged + image | images/treatments/gfc-hair-therapy.webp | true | Dermatology|
| `hair-related-treatments` | `hair-related-treatments` | merged + image | images/treatments/prp-hair-treatment.webp | true | Dermatology|
| `thread-treatments` | `thread-treatments` | merged + image | images/treatments/microneedling.webp | true | Dermatology|
| `root-canal-treatment` | `root-canal-treatment` | merged (no local image) | — | true | Dentistry|
| `full-mouth-rehabilitation` | `full-mouth-rehabilitation` | merged (no local image) | — | true | Dentistry|
| `dental-implants` | `dental-implants` | merged (no local image) | — | true | Dentistry|
| `cosmetic-dentistry` | `cosmetic-dentistry` | merged (no local image) | — | true | Dentistry|
| `teeth-jewellery` | `teeth-jewellery` | merged (no local image) | — | true | Dentistry|
| `veneers` | `veneers` | merged (no local image) | — | true | Dentistry|
| `dental-crowns` | `dental-crowns` | merged (no local image) | — | true | Dentistry|
| `dentures` | `dentures` | merged (no local image) | — | true | Dentistry|
| `gum-surgeries` | `gum-surgeries` | merged (no local image) | — | true | Dentistry|
| `pediatric-dental-procedures` | `pediatric-dental-procedures` | merged (no local image) | — | true | Dentistry|
| `biopsies` | `biopsies` | merged (no local image) | — | true | Oral Pathology|
| `histopathological-reports` | `histopathological-reports` | merged (no local image) | — | true | Oral Pathology|
| `impacted-tooth-procedures` | `impacted-tooth-procedures` | merged (no local image) | — | true | Dentistry|
| `jaw-fracture-management` | `jaw-fracture-management` | merged (no local image) | — | true | Oral Pathology|
| `digital-x-rays` | `digital-x-rays` | merged (no local image) | — | true | Dentistry|
| `orthodontic-aligners` | `orthodontic-aligners` | merged (no local image) | — | true | Dentistry|

