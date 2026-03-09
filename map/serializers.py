from rest_framework import serializers

from map.models import RestaurantPermit


class RestaurantPermitSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantPermit
        fields = "__all__"
