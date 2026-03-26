from rest_framework import serializers

from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    #TODO: rewrite to have the form NAME: {area_id, num_permits} b/c easier to use with the .js

    class Meta:
        model = CommunityArea
        fields = ["name", "area_id", "num_permits"]

    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        num_perms = 0
        all_restaurants = RestaurantPermit.objects.all()
        for restaurant in all_restaurants:
            #why is community_area_id a str but obj.area_id an int?
            #I see - CharField vs IntegerField
            #this is better b/c not all strings have int reps but all ints have string reps
            if restaurant.community_area_id == str(obj.area_id):
                num_perms += 1
        return num_perms
