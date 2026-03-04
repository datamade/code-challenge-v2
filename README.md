# Code Challenge v2

_A shiny new Django project!_

## Development

### Setup

#### Docker

Development requires a local installation of [Docker](https://docs.docker.com/install/)
and [Docker Compose](https://docs.docker.com/compose/install/).

#### Pre-commit

Pre-commit hooks are scripts that run on your local machine before every commit.

We use the [pre-commit](https://pre-commit.com/) framework to run code linters and formatters that keep our codebase clean.

To set up Pre-Commit, install the Python package on your local machine using:

```bash
python -m pip install pre-commit
```

If you'd rather not install pre-commit globally, create and activate a [virtual environment](https://docs.python.org/3/library/venv.html) in this repo before running the above command.

Then, run:

```bash
pre-commit install
```

Since hooks are run locally, you can modify which scripts are run before each commit by modifying `.pre-commit-config.yaml`.

### Usage

#### Running the app

```bash
docker compose up
```

#### Running the tests

```bash
docker compose -f docker-compose.yml -f tests/docker-compose.yml run --rm app
```

#### Managing site styles

We use the Bootstrap Node package to build a custom version of Bootstrap for our use. To
make changes to Bootstrap defaults (colors, layout, etc.), update the included Sass file
at `map/static/scss/map.scss`. Changes
to this file will automatically be applied during local development.

To add styles unrelated to Bootstrap, e.g., customizing a map or some other novel element,
update the included CSS file at `map/static/css/map.css`.


