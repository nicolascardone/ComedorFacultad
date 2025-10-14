import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BASE_API_URL } from "@/config/app-query-client";
import { useToken } from "@/services/TokenContext";

export type KitchenStaffUser = {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  edad: number;
  genero: string;
  domicilio: string;
  role: string;
  emailVerified: boolean;
};

export type KitchenStaffCreateRequest = {
  username: string;
  password: string;
  nombre: string;
  apellido: string;
  email: string;
  edad: number;
  genero: string;
  domicilio: string;
};

export type KitchenStaffUpdateRequest = {
  nombre: string;
  apellido: string;
  email: string;
  edad: number;
  genero: string;
  domicilio: string;
};

export function useKitchenStaffList() {
  const [tokenState] = useToken();

  return useQuery({
    queryKey: ["kitchenStaff"],
    queryFn: async (): Promise<KitchenStaffUser[]> => {
      const token = tokenState.state === "LOGGED_IN" ? tokenState.tokens.accessToken : "";
      const response = await fetch(BASE_API_URL + "/admin/users/kitchen-staff", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.ok) {
        return await response.json();
      } else {
        throw new Error(`Failed to fetch kitchen staff: ${response.status}`);
      }
    },
    enabled: tokenState.state === "LOGGED_IN",
  });
}

export function useCreateKitchenStaff() {
  const [tokenState] = useToken();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: KitchenStaffCreateRequest) => {
      const token = tokenState.state === "LOGGED_IN" ? tokenState.tokens.accessToken : "";
      const response = await fetch(BASE_API_URL + "/admin/users/kitchen-staff", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`, 
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req),
      });

      if (!response.ok) {
        throw new Error(`Error creating kitchen staff: ${await response.text()}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kitchenStaff"] });
    },
  });
}

export function useUpdateKitchenStaff() {
  const [tokenState] = useToken();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: KitchenStaffUpdateRequest }) => {
      const token = tokenState.state === "LOGGED_IN" ? tokenState.tokens.accessToken : "";
      const response = await fetch(BASE_API_URL + `/admin/users/kitchen-staff/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`, 
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Error updating kitchen staff: ${await response.text()}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kitchenStaff"] });
    },
  });
}

export function useDeleteKitchenStaff() {
  const [tokenState] = useToken();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const token = tokenState.state === "LOGGED_IN" ? tokenState.tokens.accessToken : "";
      const response = await fetch(BASE_API_URL + `/admin/users/kitchen-staff/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`, 
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Error deleting kitchen staff: ${await response.text()}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kitchenStaff"] });
    },
  });
}