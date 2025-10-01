import { useState, useEffect } from 'react';
import axios from "axios";

export const useApi = () => {
  const [apiItems, setApiItems] = useState([]);
  const [consumptionData, setConsumptionData] = useState([]);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsFetching(true);
      
      const purchaseResponse = await axios.get('http://137.97.126.110:8008/get/all/buyingItem');
      setApiItems(purchaseResponse.data);
      
      const transformedData = purchaseResponse.data.map((item, index) => ({
        id: `purchase-${index + 1}`,
        name: item.itemName,
        quantity: item.totalQuantity,
        employeeId: '',
        date: item.date,
        brand: item.itemBrand,
        cost: item.cost,
        buyer: item.boughtPersonName,
        type: 'purchase',
        originalData: item 
      }));
      
      const consumptionResponse = await axios.get('http://137.97.126.110:8008/consumptionData/getAllData');
      setConsumptionData(consumptionResponse.data);

      const transformedConsumptionData = consumptionResponse.data.map((item, index) => ({
        id: `consumption-${index + 1}`,
        name: item.itemName,
        quantity: item.quantity,
        employeeId: item.employeeid ? item.employeeid.toString() : '',
        date: item.date,
        brand: item.itemBrand,
        cost: 0,
        buyer: item.consumedPersonName,
        type: 'consumption',
        originalData: item 
      }));

      setItems([...transformedData, ...transformedConsumptionData]);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data from server');
    } finally {
      setIsFetching(false);
    }
  };

  const createBuyItem = async (itemData) => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        "http://137.97.126.110:8008/create/buyItem",
        {
          itemName: itemData.name,
          totalQuantity: Number(itemData.quantity),
          date: itemData.date,
          itemBrand: itemData.brand,
          cost: Number(itemData.cost),
          boughtPersonName: itemData.buyer,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);
      await fetchData();
      return response.data;
    } catch (error) {
      console.error("Error creating purchase item:", error);
      alert("Failed to create purchase item. Please try again.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const createConsumptionItem = async (itemData) => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        "http://137.97.126.110:8008/create/consumptiondata/",
        {
          itemName: itemData.name,
          quantity: Number(itemData.quantity),
          date: itemData.date,
          itemBrand: itemData.brand,
          employeeid: Number(itemData.employeeId),
          consumedPersonName: itemData.buyer,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);
      await fetchData();
      return response.data;
    } catch (error) {
      console.error("Error creating consumption item:", error);
      alert("Failed to create consumption item. Please try again.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteConsumptionItem = async (item) => {
    try {
      const originalData = item.originalData || item;
      
      const deleteData = {
        itemName: originalData.itemName || item.name,
        quantity: Number(originalData.quantity || item.quantity),
        date: originalData.date || item.date,
        itemBrand: originalData.itemBrand || item.brand,
        employeeid: Number(originalData.employeeid || item.employeeId),
        consumedPersonName: originalData.consumedPersonName || item.buyer
      };

      console.log("Sending consumption delete data:", deleteData);

      const response = await axios.delete(
        "http://137.97.126.110:8008/delete/data/consumption/",
        {
          data: deleteData,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Delete Consumption API Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error deleting consumption item:", error);
      console.error("Error details:", error.response?.data);
      throw error;
    }
  };

  const deletePurchaseItem = async (item) => {
    try {
      const originalData = item.originalData || item;
      
      const deleteData = {
        itemName: originalData.itemName || item.name,
        totalQuantity: Number(originalData.totalQuantity || item.quantity),
        date: originalData.date || item.date,
        itemBrand: originalData.itemBrand || item.brand,
        cost: Number(originalData.cost || item.cost),
        boughtPersonName: originalData.boughtPersonName || item.buyer
      };

      console.log("Sending purchase delete data:", deleteData);

      const response = await axios.delete(
        "http://137.97.126.110:8008/delete/data/boughtdata",
        {
          data: deleteData,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Delete Purchase API Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error deleting purchase item:", error);
      console.error("Error details:", error.response?.data);
      throw error;
    }
  };

  return {
    apiItems,
    consumptionData,
    items,
    setItems,
    isLoading,
    isFetching,
    fetchData,
    createBuyItem,
    createConsumptionItem,
    deleteConsumptionItem,
    deletePurchaseItem
  };
};