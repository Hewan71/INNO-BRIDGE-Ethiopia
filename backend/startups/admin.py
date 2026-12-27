from django.contrib import admin
from .models import StartupProfile, StartupApplication


@admin.register(StartupProfile)
class StartupProfileAdmin(admin.ModelAdmin):
    list_display = ("startup_name", "founder_name", "industry", "location")


@admin.register(StartupApplication)
class StartupApplicationAdmin(admin.ModelAdmin):
    list_display = ("idea_title", "startup", "status", "funding_needed", "created_at")
    list_filter = ("status", "development_stage")
    search_fields = ("idea_title", "startup__startup_name")