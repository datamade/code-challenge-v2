.PHONY: all
all: data/raw/community-areas.geojson data/raw/chicago-restaurants.csv

.PHONY: clean
clean:
	rm data/raw/chicago-restaurants.csv data/raw/community-areas.geojson

data/raw/chicago-restaurants.csv:
	curl https://data.cityofchicago.org/api/v3/views/fr9j-f3pa/query.csv?app_token=$$CDP_APP_TOKEN -o $@

data/raw/community-areas.geojson:
	curl https://data.cityofchicago.org/resource/igwz-8jzy.geojson -o $@
