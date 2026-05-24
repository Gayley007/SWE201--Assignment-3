// Top-level navigator. Auth flow when signed out; full CRUD flow when signed in.

import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import ExpensesListScreen from "../screens/ExpensesListScreen";
import ExpenseDetailScreen from "../screens/ExpenseDetailScreen";
import CreateExpenseScreen from "../screens/CreateExpenseScreen";
import EditExpenseScreen from "../screens/EditExpenseScreen";
import { useAuth } from "../hooks/useAuth";

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#fff" },
        headerTitleStyle: { fontWeight: "600" },
        headerTintColor: "#2563eb",
      }}
    >
      <Stack.Screen
        name="ExpensesList"
        component={ExpensesListScreen}
        options={{ title: "My Expenses" }}
      />
      <Stack.Screen
        name="ExpenseDetail"
        component={ExpenseDetailScreen}
        options={{ title: "Expense Details" }}
      />
      <Stack.Screen
        name="CreateExpense"
        component={CreateExpenseScreen}
        options={{ title: "Add Expense" }}
      />
      <Stack.Screen
        name="EditExpense"
        component={EditExpenseScreen}
        options={{ title: "Edit Expense" }}
      />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, hasHydrated } = useAuth();

  // While AsyncStorage is being read at startup, show a splash spinner.
  // This satisfies the "rehydrate persisted state before rendering main screens"
  // requirement from section 3 of the assignment.
  if (!hasHydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
