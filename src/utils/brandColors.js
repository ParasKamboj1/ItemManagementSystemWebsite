export const getBrandColor = (brand) => {
  const colors = {
    'Borbon': 'bg-green-100 text-green-800 border-green-200',
    'Monaco': 'bg-blue-100 text-blue-800 border-blue-200',
    'Bounce': 'bg-red-100 text-red-800 border-red-200',
    'Jeera': 'bg-purple-100 text-purple-800 border-purple-200',
    '20-20': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Apple': 'bg-gray-100 text-gray-800 border-gray-200',
    'oreo': 'bg-amber-100 text-amber-800 border-amber-200',
    'Patanjali': 'bg-green-100 text-green-800 border-green-200',
    'bourbon': 'bg-red-100 text-red-800 border-red-200',
    'fast food': 'bg-orange-100 text-orange-800 border-orange-200',
    'Burbon': 'bg-purple-100 text-purple-800 border-purple-200',
    'Bourban': 'bg-blue-100 text-blue-800 border-blue-200',
    'Oreo': 'bg-black-100 text-black-800 border-black-200',
    'Green Colour': 'bg-green-100 text-green-800 border-green-200',
  };
  return colors[brand] || 'bg-orange-100 text-orange-800 border-orange-200';
};