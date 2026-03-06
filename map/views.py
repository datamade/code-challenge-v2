import os
import csv
import json

from django.shortcuts import render
from django.views.generic import TemplateView

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status


class Home(TemplateView):
    template_name = "map/home_page.html"


class MapDataView(APIView):
    def get(self, request):
        DATA_DIR = os.path.join(os.getcwd(), 'data/raw')
        response = {"restaurants": [], "community_areas": {}}

        # Load in the csv of restaurants
        with open(f"{DATA_DIR}/chicago-restaurants.csv", "r") as data_infile:
            reader = csv.DictReader(data_infile)
            response["restaurants"] = [row for row in reader]

        # Load in the geojson of community areas
        with open(f"{DATA_DIR}/community-areas.geojson", "r") as geojson_infile:
            response["community_areas"] = json.load(geojson_infile)

        return Response(response, status=status.HTTP_200_OK)


def robots_txt(request):
    return render(
        request,
        "map/robots.txt",
        {"ALLOW_CRAWL": True if os.getenv("ALLOW_CRAWL") == "True" else False},
        content_type="text/plain",
    )


def page_not_found(request, exception, template_name="404.html"):
    return render(request, template_name, status=404)


def server_error(request, template_name="500.html"):
    return render(request, template_name, status=500)
