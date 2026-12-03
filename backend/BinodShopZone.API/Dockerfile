# Stage 1: Build the ASP.NET Core application
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build

WORKDIR /src

COPY ["BinodShopZone.API.csproj", "./"]

RUN dotnet restore "BinodShopZone.API.csproj"

COPY . .

RUN dotnet publish "BinodShopZone.API.csproj" \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false


# Stage 2: Run the published application
FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "BinodShopZone.API.dll"]