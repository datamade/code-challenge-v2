from rest_framework import serializers

from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityArea
        fields = ["name", "area_id", "num_permits"]

    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        """
        TODO: supplement each community area object with the number
        of permits issued in the given year.
 
        e.g. The endpoint /map-data/?year=2017 should return something like:
        [
            {
                "ROGERS PARK": {
                    area_id: 17,
                    num_permits: 2
                },
                "BEVERLY": {
                    area_id: 72,
                    num_permits: 2
                },
                ...
            }
        ]
        """
        # Since fields in line 9 started as ["name", "num_permits"], I stayed with that structure and added area_id
        # to try and match the provided example. Still, community area names are not keys. 

        # Get the query year
        query_year = self.context.get('year')
        # Get the object's area id
        ca_id = obj.area_id

        # Filter for permits issued in that area and year, then return
        restaurants = RestaurantPermit.objects.filter(community_area_id=ca_id, issue_date__year=query_year)
        return len(restaurants)

        pass
