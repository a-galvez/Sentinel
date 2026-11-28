FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
# PublishSelfContained=false + sin ReadyToRun: código portable entre CPUs.
RUN dotnet publish Sentinel.API \
    -c Release \
    -o /app \
    /p:PublishReadyToRun=false \
    /p:TieredPGO=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV DOTNET_EnableWriteXorExecute=0
ENTRYPOINT ["dotnet", "Sentinel.API.dll"]
