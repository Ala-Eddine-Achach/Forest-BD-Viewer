import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      lastLogin
      mapState {
        id
        longitude
        latitude
        zoom
        filters
      }
    }
  }
`;

export const GET_FOREST_DATA_QUERY = gql`
  query GetForestData($bounds: BoundsInput, $communeCode: String, $filters: ForestFiltersInput) {
    getForestData(bounds: $bounds, communeCode: $communeCode, filters: $filters) {
      id
      species 
      surfaceArea
      ageClass
      density
      geojson
    }
  }
`;

export const GET_REGIONS_QUERY = gql`
  query GetRegions {
    getRegions {
      id
      code
      name
      geojson
    }
  }
`;

export const GET_DEPARTMENTS_QUERY = gql`
  query GetDepartments($regionCode: String!) {
    getDepartments(regionCode: $regionCode) {
      id
      code
      name
      geojson
    }
  }
`;

export const GET_COMMUNES_QUERY = gql`
  query GetCommunes($departmentCode: String!) {
    getCommunes(departmentCode: $departmentCode) {
      id
      code
      name
      geojson
    }
  }
`;

export const GET_CADASTRAL_PARCELS_QUERY = gql`
  query GetCadastralParcels($bounds: BoundsInput!) {
    getCadastralParcels(bounds: $bounds) {
      id
      parcelId
      geojson
    }
  }
`;

export const GET_AVAILABLE_SPECIES_QUERY = gql`
  query GetAvailableSpecies {
    getAvailableSpecies
  }
`;

export const ANALYZE_SPATIAL_AREA_QUERY = gql`
  query AnalyzeSpatialArea($polygon: JSONObject!) {
    analyzeSpatialArea(polygon: $polygon) {
      totalArea
      parcels
      speciesBreakdown {
        species
        area
        percentage
      }
    }
  }
`;
