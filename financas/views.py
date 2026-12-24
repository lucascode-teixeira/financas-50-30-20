from django.shortcuts import render


def inicio(request):
    return render(request, 'financas/index.html')

# Create your views here.
