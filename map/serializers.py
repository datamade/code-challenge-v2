from rest_framework import serializers

from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityArea
        fields = ["name", "area_id", "num_permits"]

    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        num_perms = 0
        all_restaurants = RestaurantPermit.objects.all()
        for restaurant in all_restaurants:
            print(restaurant.issue_date.year)
            print(self.context)
            #why is community_area_id a str but obj.area_id an int?
            #I see - CharField vs IntegerField
            #this is better b/c not all strings have int reps but all ints have string reps
            if (restaurant.community_area_id == str(obj.area_id)) and (int(self.context["year"]) == int(restaurant.issue_date.year)):
                num_perms += 1
        return num_perms
