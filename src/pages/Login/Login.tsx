import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NODE_URL, nodeApi } from "@/api/Api";
import { useState } from "react";
import Spinner from "@/components/Spinner/Spinner";
import { postData } from "@/utility/utility";
import { useGlobalContext } from "@/context/Global/GlobalContext";
import { useLocation, useNavigate } from "react-router-dom";

const formSchema = z.object({
  user: z
    .string()
    .min(2, "Username or email must be at least 2 characters.")
    .refine(
      (value) => {
        const isEmail = z.string().email().safeParse(value).success;
        const isUsername = value.length >= 2;
        return isEmail || isUsername;
      },
      {
        message: "Enter a valid email or username.",
      },
    ),
  password: z.string().min(5, "Password must be at least 5 characters."),
});

const Login = () => {
  const { setToken } = useGlobalContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      user: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const loginParams = {
      baseURL: NODE_URL,
      url: nodeApi.Login,
      setLoading: setIsLoading,
      payload: {
        user: data.user,
        password: data.password,
      },
      isToast: true,
      //   isConsole?: boolean;
      //   accessToken?: string;
    };

    const res = await postData(loginParams);
    console.log(res);
    if (res.status === 200) {
      setToken(res.data);
      navigate(location?.state?.from || "/", { replace: true });
    }
  };
  return (
    <div className="w-screen h-screen flex justify-center items-center">
      <Card className="w-full sm:max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Insert your credentials.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                name="user"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-rhf-demo-title">
                      Username or Email
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-rhf-demo-title"
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter username or email"
                      autoComplete="off"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-rhf-demo-description">
                      Password
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-rhf-demo-title"
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter password"
                      autoComplete="off"
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Reset
            </Button>
            <Button type="submit" form="form-rhf-demo" disabled={isLoading}>
              {isLoading ? <Spinner color="white" size="20" /> : "Submit"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Login;
