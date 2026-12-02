'use client'

import { createContext, ReactNode, useContext } from "react"

type PageEditingContextValue = {
    editable: boolean
    updateElementProps: (
        elementId: string,
        patch: Record<string, unknown>
    ) => void
}

type PageEditingProviderProps = {
    children: ReactNode
    value: PageEditingContextValue
}

const PageEditingContext = createContext<PageEditingContextValue | null>(null)

export function PageEditingProvider({
    children,
    value,
}: PageEditingProviderProps) {
    return (
        <PageEditingContext.Provider value={value}>
            {children}
        </PageEditingContext.Provider>
    )
}

export function usePageEditingContext() {
    const context = useContext(PageEditingContext)
    if (!context) {
        throw new Error(
            "usePageEditingContext must be used within a PageEditingProvider"
        )
    }
    return context
}