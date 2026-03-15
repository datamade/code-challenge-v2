from rest_framework import serializers
from map.models import CommunityArea, RestaurantPermit


class CommunityAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityArea
        fields = ["name", "num_permits"]

    #SerializerMethodField allows us to compute a value dynamically
    #instead of reading it directly from the database model
    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        """
        This function calculates how many restaurant permits were issued
        in this specific community area during the selected year.

        The year is expected to be passed from the view through the serializer
        context (for example: serializer = CommunityAreaSerializer(queryset, context={"year": year}))
        """

        #Get the requested year from the serializer context
        year = self.context.get("year")

        #Query the RestaurantPermit table to count permits that:
        #1. Belong to this community area (obj)
        #2. Were issued during the selected year
        permit_count = RestaurantPermit.objects.filter(
            community_area=obj,
            issue_date__year=year
        ).count()

        #Return the number of permits found
        return permit_count
