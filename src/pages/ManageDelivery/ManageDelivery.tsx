import { NODE_URL, nodeApi } from "@/api/Api";
import { useSocketContext } from "@/context/SocketContext";
import type { IUser } from "@/types/user";
import { loadData } from "@/utility/utility";
import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { convertDate, renderUserName } from "@/utility/converterUtility";
import { useGlobalContext } from "@/context/Global/GlobalContext";
import { Checkbox } from "@/components/ui/checkbox";
import type { IOrder } from "@/types/order";
import { toast } from "sonner";

const ManageDelivery = () => {
  const { users } = useGlobalContext();
  const { orders, emitDeliveryRequest } = useSocketContext();
  const [deliveryMans, setDeliveryMans] = useState<IUser[]>([]);
  const [selectedDeliveryMan, setSelectedDeliveryMan] = useState<
    IUser | undefined
  >(undefined);

  const readyOrders = orders.filter(
    (item) => item.status_code === "READY TO PICK-UP",
  );

  useEffect(() => {
    const loadDeliveryMan = async () => {
      const params = {
        baseURL: NODE_URL,
        url: `${nodeApi.DeliveryMan}?page=1&limit=10`,
      };

      const res = await loadData(params);
      if (res) {
        setDeliveryMans(res.result);
      }
    };

    loadDeliveryMan();
  }, []);

  const handleEmitDeliveryRequest = (order: IOrder) => {
    if (!selectedDeliveryMan) return;
    emitDeliveryRequest({
      delivery_man_id: selectedDeliveryMan?.user_id as number,
      order: order,
    });
    toast("Request Sent");
  };

  return (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[100px]">Order Id</TableHead>
          <TableHead>Order Items</TableHead>
          <TableHead>Ordered at</TableHead>
          <TableHead>Select Delivery Man</TableHead>
          <TableHead>Confirmed Delivery Man</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {readyOrders.map((order) => (
          <TableRow key={order.order_id}>
            <TableCell>{order.order_id}</TableCell>
            <TableCell className="flex gap-1">
              {order.order_items?.map((item, itemIndex) => (
                <span
                  key={item.food_id}
                >{`${itemIndex + 1}. ${item.food_name} × ${item.quantity}`}</span>
              ))}
            </TableCell>
            <TableCell>{convertDate(order.created_at)}</TableCell>
            <TableCell>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">Select Delivery Man</Button>
                </PopoverTrigger>
                <PopoverContent className="w-150">
                  <div className="flex flex-col gap-4">
                    {deliveryMans.map((man) => (
                      <div
                        onClick={() => setSelectedDeliveryMan(man)}
                        className="grid grid-cols-11 px-4 py-2 border border-black rounded-md cursor-pointer"
                      >
                        <div className="col-span-1">
                          <Checkbox
                            checked={
                              selectedDeliveryMan?.user_id === man.user_id
                            }
                          />
                        </div>
                        <div className="col-span-2">
                          <Label className="font-bold mb-1">Name</Label>
                          <p className="">
                            {renderUserName(man.user_id, users)}
                          </p>
                        </div>
                        <div className="col-span-5">
                          <Label className="font-bold mb-1">
                            Phone Numbers
                          </Label>
                          {man.phone.map((item) => (
                            <p key={item}>{item}</p>
                          ))}
                        </div>
                        <div className="col-span-3">
                          <Label className="font-bold mb-1">
                            Current Location
                          </Label>
                          <p className="">{(man.latitude, man.longitude)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </TableCell>
            <TableCell>
              {renderUserName(order.delivery_man_id, users)}
            </TableCell>
            <TableCell className="text-right">
              <Button
                disabled={order.delivery_man_id !== null}
                onClick={() => handleEmitDeliveryRequest(order)}
                className="cursor-pointer"
                variant="default"
              >
                Send Request
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default ManageDelivery;
