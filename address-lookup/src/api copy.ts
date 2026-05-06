//import { type AddressResponse,  type ApiError} from "./types";

const API_URL =
  "http://localhost:3000/address";

/*const API_URL = 
  "https://s5gheuwfm7cjthkzshmnuixvse0xxrqo.lambda-url.ap-southeast-2.on.aws/";*/

export const fetchAddressData = async (address: string) => {
  const res = await fetch(`${API_URL}?address=${encodeURIComponent(address)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ address }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "API error");
  }

  return data;
};