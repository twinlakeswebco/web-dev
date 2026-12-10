# Verified lake outlines

Derived 2026-12-10 from the USGS National Hydrography Dataset, Waterbody Large Scale layer 12:
https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12

| Lake | GNIS ID | Permanent identifier | Record date | Original / display vertices |
|---|---|---|---|---|
| Rough River Lake, Kentucky | 00502393 | 120021999 | 2022-05-12 | 73,974 / 1,885 |
| Nolin Lake, Kentucky | 00499511 | 120021767 | 2020-09-14 | 63,252 / 1,814 |

The initial name query also returned a different Nolin Lake (GNIS 00135395), which was excluded. Selection uses the Kentucky GNIS identifiers and asserts regional coordinate bounds. These are historical reservoir polygons, not a claim about today's water levels or navigation accuracy. USGS NHD is public-domain US government data; attribution is retained on the page and standalone SVG.

Reproduction: request `https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12/query` with `f=json`, `where=GNIS_NAME IN ('Rough River Lake','Nolin Lake','Nolin River Lake')`, `outFields=*`, `returnGeometry=true`, `outSR=4326`, `geometryPrecision=7`. Save the response, then from v2 run `python3 scripts/prepare-lakes.py /path/to/response.json`. The source response SHA-256 and identities are in `src/data/lakes.json`. Future source revisions may change the checksum; review those changes instead of assuming equivalent geometry.

A common local equirectangular projection at 37.5° N preserves north, relative positions and scale. Douglas–Peucker simplification tolerance is 0.3 drawing pixels in the 1000×700 view, followed by coordinates rounded to 0.01 pixels. All 15 source polygon rings are retained, including three subpixel islands left unsimplified to avoid collapsing them. Closed rings and islands are retained with even-odd fill; shorelines are not spline-smoothed or independently stretched. Leitchfield uses the existing approximate 37.48° N / 86.29° W marker.

The stage still layers the monogram over the landscape. `/assets/generated/lakes.svg` provides an unobscured review of both outlines, linked from Local roots. Surrounding terrain contours remain an artistic pattern and are labeled illustrative. This replaces the provisional lake sketches; it does not turn the illustration into a survey map.
