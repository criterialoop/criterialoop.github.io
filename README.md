# CriteriaLoop Studio — GitHub Pages

The live site is [criterialoop.github.io](https://criterialoop.github.io/).

All Studio and engine code is developed in [criterialoop/criterialoop](https://github.com/criterialoop/criterialoop). The Pages workflow fetches its `main` branch, builds Studio using its Python publication script and deploys the generated artifact. It checks for new source revisions twice an hour and supports manual dispatch. The published source commit is recorded at `/source-revision.txt`.

The site runs planning and case authoring locally in the browser. Docker verification and agent execution use the installed CriteriaLoop Studio.
