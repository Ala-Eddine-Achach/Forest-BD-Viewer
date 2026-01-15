'use client';

import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink, from } from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { setContext } from '@apollo/client/link/context';
import { ReactNode, useMemo } from 'react';

const httpLink = createHttpLink({
    uri: process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql',
    credentials: 'include',
});

const authLink = setContext((_, { headers }) => {
    // Get the authentication token from local storage
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    return {
        headers: {
            ...headers,
            authorization: token ? `Bearer ${token}` : '',
        },
    };
});

const errorLink = onError(({ graphQLErrors, networkError, operation }) => {
    if (graphQLErrors) {
        graphQLErrors.forEach(({ message, locations, path }) =>
            console.error(
                `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}, Operation: ${operation.operationName}`
            )
        );
    }
    if (networkError) {
        console.error(`[Network error]: ${networkError}, Operation: ${operation.operationName}`);
    }
});

function makeClient() {
    return new ApolloClient({
        link: from([errorLink, authLink.concat(httpLink)]),
        cache: new InMemoryCache({
            typePolicies: {
                Query: {
                    fields: {
                        getForestData: {
                            merge: false,
                        },
                        getCadastralParcels: {
                            merge: false,
                        },
                    },
                },
            },
        }),
        defaultOptions: {
            watchQuery: {
                fetchPolicy: 'network-only',
            },
        },
    });
}

export function ApolloWrapper({ children }: { children: ReactNode }) {
    const client = useMemo(() => makeClient(), []);

    return (
        <ApolloProvider client={client}>
            {children}
        </ApolloProvider>
    );
}
