import { useState, useMemo } from 'react';

export const useFilters = (apiItems, consumptionData) => {
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedBuyer, setSelectedBuyer] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const brands = useMemo(() => 
    ['All', ...new Set([...apiItems.map(item => item.itemBrand), ...consumptionData.map(item => item.itemBrand)])],
    [apiItems, consumptionData]
  );

  const buyers = useMemo(() => 
    ['All', ...new Set([...apiItems.map(item => item.boughtPersonName), ...consumptionData.map(item => item.consumedPersonName)])],
    [apiItems, consumptionData]
  );

  const employeeIds = ['EMP001', 'EMP002', 'EMP003', 'EMP004', 'EMP005', 'EMP006', 'EMP007', 'EMP008', 'EMP009', 'EMP010'];

  return {
    selectedBrand,
    setSelectedBrand,
    selectedBuyer,
    setSelectedBuyer,
    searchTerm,
    setSearchTerm,
    brands,
    buyers,
    employeeIds
  };
};