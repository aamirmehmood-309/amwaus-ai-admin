'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type CategoryType = 'all' | '1' | '2';

interface FilterContextType {
    categoryType: CategoryType;
    setCategoryType: (type: CategoryType) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: ReactNode }) => {
    const [categoryType, setCategoryType] = useState<CategoryType>('all');

    return (
        <FilterContext.Provider value={{ categoryType, setCategoryType }}>
            {children}
        </FilterContext.Provider>
    );
};

export const useFilter = () => {
    const context = useContext(FilterContext);
    if (context === undefined) {
        throw new Error('useFilter must be used within a FilterProvider');
    }
    return context;
};
