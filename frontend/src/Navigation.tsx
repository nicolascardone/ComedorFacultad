import { Redirect, Route, Switch } from "wouter";

import { LoginScreen } from "@/screens/LoginScreen";
import { MainScreen } from "@/screens/MainScreen";
import { AdminScreen } from "@/screens/AdminScreen";
import { SignupScreen } from "@/screens/SignupScreen";
import { CocinaScreen } from "@/screens/cocina/CocinaScreen";
import { EstudianteScreen } from "@/screens/student/EstudianteScreen";
import { MenuDelDiaScreen } from "@/screens/cocina/MenuDelDiaScreen";
import { MenuDelDiaEstudianteScreen } from "@/screens/student/MenuDelDiaEstudianteScreen";
import { ControlStockScreen } from "@/screens/cocina/ControlStockScreen";
import PasswordReset from "@/components/PasswordReset/PasswordReset";
import ForgotPassword from "@/components/ForgotPassword/ForgotPassword";
import { useToken, useUserRole } from "@/services/TokenContext";

export const Navigation = () => {
  const [tokenState] = useToken();
  const userRole = useUserRole();

  switch (tokenState.state) {
    case "LOGGED_IN":
    case "REFRESHING":
      if (userRole === "ADMIN") {
        return (
          <Switch>
            <Route path="/admin">
              <AdminScreen />
            </Route>
            <Route path="/cocina/menu-del-dia">
              <MenuDelDiaScreen />
            </Route>
            <Route path="/cocina/control-stock">
              <ControlStockScreen />
            </Route>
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
            <Route path="/cocina">
              <CocinaScreen />
            </Route>
            <Route path="/cocina/menu-del-dia">
              <MenuDelDiaScreen />
            </Route>
            <Route path="/cocina/control-stock">
              <ControlStockScreen />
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
            <Route path="/estudiante">
              <EstudianteScreen />
            </Route>
            <Route path="/estudiante/menu-del-dia">
              <MenuDelDiaEstudianteScreen />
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

      // Fallback para usuarios sin rol específico o mientras se refresca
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
          <Route path="/forgot-password">
            <ForgotPassword />
          </Route>
          <Route path="/password-reset">
            <PasswordReset />
          </Route>
          <Route>
            <Redirect href="/login" />
          </Route>
        </Switch>
      );
    default:
      // Make the compiler check this is unreachable
      return tokenState satisfies never;
  }
};
