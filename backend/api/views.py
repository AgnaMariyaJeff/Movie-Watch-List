from django.contrib.auth.models import User
from rest_framework import generics, viewsets
from rest_framework.permissions import AllowAny

from .models import Media
from .serializers import MediaSerializer, UserRegistrationSerializer


class RegisterView(generics.CreateAPIView):
    """Public registration endpoint — all other endpoints require JWT auth."""

    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class MediaViewSet(viewsets.ModelViewSet):
    serializer_class = MediaSerializer

    def get_queryset(self):
        # Security: users may only access their own media records.
        queryset = Media.objects.filter(owner=self.request.user)
        status = self.request.query_params.get("status")
        if status in {Media.MediaStatus.WATCHED, Media.MediaStatus.UNWATCHED}:
            queryset = queryset.filter(status=status)
        return queryset

    def perform_create(self, serializer):
        # Never trust owner from the client — assign from the authenticated user.
        serializer.save(owner=self.request.user)
