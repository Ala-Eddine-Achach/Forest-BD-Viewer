import { gql } from '@apollo/client';

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      refreshToken
      user {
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
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      refreshToken
      user {
        id
        email
        mapState {
          id
          longitude
          latitude
          zoom
          filters
        }
      }
    }
  }
`;

export const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`;

export const REFRESH_TOKEN_MUTATION = gql`
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(refreshToken: $refreshToken) {
      accessToken
      refreshToken
    }
  }
`;

export const SAVE_MAP_STATE_MUTATION = gql`
  mutation SaveMapState($input: MapStateInput!) {
    saveMapState(input: $input) {
      id
      updatedAt
    }
  }
`;
