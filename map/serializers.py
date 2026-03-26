from rest_framework import serializers

from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityArea
        fields = ["name", "num_permits"]

    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        num_perms = 0
        all_restaurants = RestaurantPermit.objects.all()
        print(all_restaurants)
        for restaurant in all_restaurants:
            #why is community_area_id a str but obj.area_id an int?
            if int(restaurant.community_area_id) == obj.area_id:
                num_perms += 1
        return num_perms
        # """
        # TODO: supplement each community area object with the number
        # of permits issued in the given year.
        #
        # e.g. The endpoint /map-data/?year=2017 should return something like:
        # [
        #     {
        #         "ROGERS PARK": {
        #             area_id: 17,
        #             num_permits: 2
        #         },
        #         "BEVERLY": {
        #             area_id: 72,
        #             num_permits: 2
        #         },
        #         ...
        #     }
        # ]
        # """
        #
        # pass
