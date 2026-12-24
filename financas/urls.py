from django.urls import path

from . import views

app_name = 'financas'

urlpatterns = [
    path('', views.inicio, name='inicio'),
]
