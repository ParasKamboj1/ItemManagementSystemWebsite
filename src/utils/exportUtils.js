export const exportToCSV = (filteredItems, activePage, selectedBrand, uniqueBuyers) => {
  const exportData = filteredItems.map(item => ({
    'Item Name': item.name,
    'Quantity': item.quantity,
    'Employee ID': item.employeeId,
    'Date': item.date,
    'Item Brand': item.brand,
    'Cost ()': item.cost.toFixed(2),
    'Person': item.buyer,
    'Type': item.type
  }));

  const summaryData = {
    'Item Name': '--- SUMMARY ---',
    'Quantity': filteredItems.reduce((sum, item) => sum + item.quantity, 0),
    'Employee ID': '',
    'Date': '',
    'Item Brand': `${filteredItems.length} records`,
    'Cost ()': filteredItems.reduce((sum, item) => sum + item.cost, 0).toFixed(2),
    'Person': `${uniqueBuyers} unique people`,
    'Type': activePage
  };

  exportData.push(summaryData);

  const headers = Object.keys(exportData[0]);
  const csvContent = [
    headers.join(','),
    ...exportData.map(row => 
      headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    
    const today = new Date().toISOString().split('T')[0];
    const brandFilter = selectedBrand === 'All' ? 'All-Brands' : selectedBrand.replace(/\s+/g, '-');
    const pageType = activePage === 'buyer' ? 'Purchases' : 'Consumption';
    link.setAttribute('download', `${pageType}-${brandFilter}-${today}.csv`);
    
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};