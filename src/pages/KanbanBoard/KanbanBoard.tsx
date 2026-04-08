import { useSocketContext } from "@/context/SocketContext";
import { Card, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { IOrder } from "@/types/order";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGlobalContext } from "@/context/Global/GlobalContext";
import { convertDate, renderUserName } from "@/utility/converterUtility";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { NODE_URL, nodeApi } from "@/api/Api";
import { postData, putData } from "@/utility/utility";
import Spinner from "@/components/Spinner/Spinner";

const KanbanBoard = () => {
  const { users, token } = useGlobalContext();
  const { orderStatus, orders, emitUpdateStatus } = useSocketContext();
  const [status, setStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const ordersByStatus = orders.reduce<Record<string, IOrder[]>>(
    (acc, order) => {
      if (!acc[order.status_code]) {
        acc[order.status_code] = [];
      }
      acc[order.status_code].push(order);
      return acc;
    },
    {},
  );

  const groupedStatuses = (orderStatus?.status_names ?? []).map((status) => ({
    ...status,
    orders: ordersByStatus[status.code] || [],
  }));

  const isDisable = (nextPosition: number) => {
    const currentStatus = orderStatus?.status_names.find(
      (item) => item.code === status,
    );

    if (!currentStatus?.position) {
      return false;
    }

    return nextPosition !== currentStatus.position + 1;
  };

  const handleUpdateStatus = async (orderId: number) => {
    const params = {
      baseURL: NODE_URL,
      url: `${nodeApi.Orders}?order_id=${orderId}`,
      setLoading: setIsUpdatingStatus,
      payload: { status_code: status, user_id: token?.user_id },
      isToast: true,
      //   isConsole?: boolean;
      //   accessToken?: string;
    };

    const res = await putData(params);
    if (res.status === 200) {
      emitUpdateStatus(orderId);
      const pushNotificationParams = {
        baseURL: NODE_URL,
        url: `${nodeApi.PushNotification}/send_status_update`,
        setLoading: setIsUpdatingStatus,
        payload: { order_id: orderId },
        // isToast: true,
        //   isConsole?: boolean;
        //   accessToken?: string;
      };

      await postData(pushNotificationParams);
    }
  };
  return (
    <div
      className={`grid gap-4`}
      style={{
        gridTemplateColumns: `repeat(${orderStatus?.columns_per_row ?? 1}, minmax(0, 1fr))`,
      }}
    >
      {groupedStatuses
        .sort((a, b) => a.position - b.position)
        .map((s) => (
          <Card
            key={s.code}
            style={{
              backgroundColor: s.color,
              minWidth: "30%",
              flexGrow: 1,
              padding: 16,
            }}
          >
            <CardTitle>
              {s.label} ({s.orders.length})
            </CardTitle>
            <Separator color="black" />
            <div className="flex flex-col gap-4">
              {s.orders.map((o) => (
                <Popover key={o.order_id}>
                  <PopoverTrigger
                    onClick={() => setStatus(o.status_code)}
                    asChild
                  >
                    <div className="grid grid-cols-10 px-4 py-2 border border-black rounded-md">
                      <div className="col-span-2">
                        <Label className="font-bold mb-1">Order Id</Label>
                        <p className="">{o.order_id}</p>
                      </div>
                      <div className="col-span-5">
                        <Label className="font-bold mb-1">Order Items</Label>
                        {o.order_items.map((item, itemIndex) => (
                          <p
                            key={item.order_item_id}
                          >{`${itemIndex + 1}. ${item.food_name} × ${item.quantity}`}</p>
                        ))}
                      </div>
                      <div className="col-span-3">
                        <Label className="font-bold mb-1">Ordered at</Label>
                        <p className="">{convertDate(o.created_at)}</p>
                      </div>
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-120 max-h-75 overflow-auto">
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="width">Order Id</Label>
                          <p className="col-span-2">{o.order_id}</p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="width">Order Items</Label>
                          <div className="col-span-2">
                            {(o.order_items ?? []).map((i, index) => (
                              <p
                                key={i.order_item_id}
                              >{`${index + 1}. ${i.food_name} × ${i.quantity}`}</p>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="width">Customer</Label>
                          <p className="col-span-2">
                            {renderUserName(o.customer_id, users)}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="maxWidth">Customer Address</Label>
                          <p className="col-span-2">
                            {o.delivery_address ? o.delivery_address : ""}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="height">Notes</Label>
                          <p className="col-span-2">{o.notes ? o.notes : ""}</p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="maxHeight">Total Ammount</Label>
                          <p className="col-span-2">{o.total_amount} Taka</p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="maxHeight">Payment Method</Label>
                          <p className="col-span-2">{o.payment_method}</p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="maxHeight">Ordered at</Label>
                          <p className="col-span-2">
                            {convertDate(o.created_at)}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                          <Label htmlFor="maxHeight">Status</Label>
                          <Select
                            defaultValue={o.status_code}
                            onValueChange={(value) => setStatus(value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {orderStatus?.status_names.map((st) => (
                                  <SelectItem
                                    disabled={
                                      st.available_for !== token?.user_type ||
                                      isDisable(st.position)
                                    }
                                    key={st.code}
                                    value={st.code}
                                  >
                                    {st.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Button
                        disabled={
                          isUpdatingStatus ||
                          s.available_for !== token?.user_type
                        }
                        onClick={() => handleUpdateStatus(o.order_id)}
                      >
                        {isUpdatingStatus ? (
                          <Spinner color="white" size="20" />
                        ) : (
                          "Update Status"
                        )}
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              ))}
            </div>
          </Card>
        ))}
    </div>
  );
};

export default KanbanBoard;
