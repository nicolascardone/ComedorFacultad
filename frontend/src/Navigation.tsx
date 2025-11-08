import { Redirect, Route, Switch } from "wouter";

import { LoginScreen } from "@/screens/LoginScreen";
import { MainScreen } from "@/screens/MainScreen";
import { AdminDashboardScreen } from "@/screens/admin/AdminDashboardScreen";
import { AdminIngredientesScreen } from "@/screens/admin/ingredientes/AdminIngredientesScreen";
import { AdminProductosScreen } from "@/screens/admin/productos/AdminProductosScreen";
import { AdminCombosScreen } from "@/screens/admin/combos/AdminCombosScreen";
import { AdminUsersScreen } from "@/screens/admin/personal/AdminUsersScreen";
import { SignupScreen } from "@/screens/SignupScreen";
import { CocinaScreenDashboard } from "@/screens/CocinaScreen/CocinaScreen";
import GestionPedidosScreen from "@/screens/cocina/GestionPedidosScreen/GestionPedidosScreen";
import { EstudianteScreen } from "@/screens/student/EstudianteScreen";
import { MenuDelDiaScreen } from "@/screens/cocina/MenuDelDiaScreen";
import { MenuDelDiaEstudianteScreen } from "@/screens/student/MenuDelDiaEstudianteScreen";
import { ControlStockScreen } from "@/screens/cocina/ControlStockScreen";
import PasswordReset from "@/components/PasswordReset/PasswordReset";
import ForgotPassword from "@/components/ForgotPassword/ForgotPassword";
import { useToken, useUserRole } from "@/services/TokenContext";
import { MyOrdersScreen } from "@/screens/student/MyOrdersScreen";
import { DiscountScreen } from "./screens/student/Discounts/DiscountsScreen";

export const Navigation = () => {
  const [tokenState] = useToken();
  const userRole = useUserRole();

  switch (tokenState.state) {
    case "LOGGED_IN":
    case "REFRESHING":
      if (userRole === "ADMIN") {
        return (
          <Switch>
            <Route path="/admin" component={AdminDashboardScreen} />
            <Route path="/admin/ingredientes" component={AdminIngredientesScreen} />
            <Route path="/admin/productos" component={AdminProductosScreen} />
            <Route path="/admin/combos" component={AdminCombosScreen} />
            <Route path="/admin/personal-cocina" component={AdminUsersScreen} />
            <Route path="/">
              <Redirect href="/admin" />
            </Route>
            <Route>
              <Redirect href="/admin" />
            </Route>
          </Switch>
        );
      }

      if (userRole === "PERSONAL_COCINA") {
        return (
          <Switch>
            <Route path="/cocina/pedidos">
              <GestionPedidosScreen />
            </Route>
            <Route path="/cocina/menu-del-dia">
              <MenuDelDiaScreen />
            </Route>
            <Route path="/cocina/control-stock">
              <ControlStockScreen />
            </Route>
            <Route path="/cocina">
              <CocinaScreenDashboard />
            </Route>
            <Route path="/">
              <Redirect href="/cocina" />
            </Route>
            <Route>
              <Redirect href="/cocina" />
            </Route>
          </Switch>
        );
      }

      if (userRole === "USER") {
        return (
          <Switch>
            <Route path="/estudiante/menu-del-dia">
              <MenuDelDiaEstudianteScreen />
            </Route>
            <Route path="/estudiante/mis-pedidos">
              <MyOrdersScreen />
            </Route>
            <Route path="/estudiante/combos-especiales">
              <DiscountScreen />
            </Route>
            <Route path="/estudiante">
              <EstudianteScreen />
            </Route>
            <Route path="/">
              <Redirect href="/estudiante" />
            </Route>
            <Route>
              <Redirect href="/estudiante" />
            </Route>

          </Switch>
        );
      }

      // fallback
      return (
        <Switch>
          <Route path="/">
            <MainScreen />
          </Route>
          <Route>
            <Redirect href="/" />
          </Route>
        </Switch>
      );

    case "LOGGED_OUT":
      return (
        <Switch>
          <Route path="/users/password/reset">
            <PasswordReset />
          </Route>
          <Route path="/password/reset">
            <PasswordReset />
          </Route>
          <Route path="/password-reset">
            <PasswordReset />
          </Route>

          <Route path="/forgot-password">
            <ForgotPassword />
          </Route>

          <Route path="/login">
            <LoginScreen />
          </Route>
          <Route path="/signup">
            <SignupScreen />
          </Route>
          <Route>
            <Redirect href="/login" />
          </Route>
        </Switch>
      );

    default:
      return tokenState satisfies never;
  }
};
