from rest_framework import serializers

from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    num_permits = serializers.SerializerMethodField()

    class Meta:
        model = CommunityArea
        fields = ["name", "area_id", "num_permits"]

    def get_num_permits(self, obj):
        year = self.context.get("year")

        permits = RestaurantPermit.objects.filter(
            community_area_id=str(obj.area_id)
        )

        if year:
            permits = permits.filter(issue_date__year=year)

        return permits.count()