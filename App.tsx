import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, inferRPCInputType } from "~/client/api";
import { useAuth, useToast } from "~/client/utils";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  Label,
  Textarea,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogFooter as ShadAlertDialogFooter,
  Badge,
  Separator,
} from "~/components/ui";

// Simple debounce utility (no external imports allowed for local dirs)
function useDebouncedValue<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay]);
  return debounced;
}

function Header() {
  const auth = useAuth();
  return (
    <header className="w-full border-b">
      <div className="container max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-start gap-3">
          <div className="flex flex-col">
            <span className="font-semibold text-sm sm:text-base">
              Чеченский государственный университет
            </span>
            <a
              href="https://priority2030.ru"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-primary hover:underline mt-1"
              title="Приоритет 2030"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                2030
              </span>
              <span className="text-xs">Приоритет 2030</span>
            </a>
          </div>
        </div>
        <nav className="hidden sm:flex items-center gap-3">
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/projects">Проекты</NavLink>
          <NavLink to="/leaders">Руководители</NavLink>
          <NavLink to="/contacts">Контакты</NavLink>
          <NavLink to="/about">О программе</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {auth.status === "authenticated" ? (
            <Badge variant="secondary">Вход выполнен</Badge>
          ) : (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => auth.signIn()}>
                Войти
              </Button>
              <Button size="sm" onClick={() => auth.signIn()}>
                Регистрация
              </Button>
            </div>
          )}
        </div>
      </div>
      <div className="sm:hidden border-t">
        <div className="container max-w-6xl mx-auto px-4 py-2 flex items-center gap-3 overflow-auto">
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/projects">Проекты</NavLink>
          <NavLink to="/leaders">Руководители</NavLink>
          <NavLink to="/contacts">Контакты</NavLink>
          <NavLink to="/about">О программе</NavLink>
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={`text-sm px-3 py-1 rounded-md transition-colors ${
        active
          ? "bg-secondary text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

function Home() {
  const auth = useAuth();
  const navigate = useNavigate();

  const go = (path: string, requiresAuth: boolean) => {
    if (requiresAuth && auth.status !== "authenticated") {
      auth.signIn();
      return;
    }
    navigate(path);
  };

  // For keyboard navigation
  const cards = [
    { title: "Проекты", path: "/projects", locked: true },
    { title: "Руководители", path: "/leaders", locked: true },
    { title: "Контакты", path: "/contacts", locked: false },
    { title: "О программе", path: "/about", locked: false },
  ];

  return (
    <main className="relative">
      {/* Background image with gradient overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="https://zovzemli.ru/wp-content/uploads/2022/12/2w7b1295-1.jpg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/20" />
      </div>

      <div className="relative z-10 container max-w-6xl mx-auto px-4 py-10">
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-3xl">
            {cards.map((card) => (
              <button
                key={card.title}
                className="focus:outline-none"
                onClick={() => go(card.path, card.locked)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    go(card.path, card.locked);
                  }
                }}
              >
                <Card className="h-full hover:bg-accent transition-colors">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{card.title}</span>
                      {card.locked && <Badge variant="secondary">🔒</Badge>}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

type UpsertProjectInput = inferRPCInputType<"upsertProject">;
type UpsertLeaderInput = inferRPCInputType<"upsertLeader">;

function ProjectsPage() {
  useAuth({ required: true });
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 400);
  const { data: projects, isInitialLoading } = useQuery(
    ["projects", debounced],
    () => apiClient.listProjects({ search: debounced }),
    { placeholderData: (prev) => prev },
  );
  const { data: leaders } = useQuery(["leaders-options"], () =>
    apiClient.listLeaders({}),
  );
  const queryClient = useQueryClient();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<UpsertProjectInput | null>(null);

  const upsertMutation = useMutation(apiClient.upsertProject, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setEditorOpen(false);
      setEditing(null);
      toast({ title: "Сохранено" });
    },
    onError: (e: any) => {
      toast({
        title: "Ошибка",
        description: e?.message ?? "Не удалось сохранить",
      });
    },
  });

  const deleteMutation = useMutation(apiClient.deleteProject, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Удалено" });
    },
    onError: (e: any) => {
      toast({
        title: "Ошибка",
        description: e?.message ?? "Не удалось удалить",
      });
    },
  });

  const startCreate = () => {
    setEditing({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      leaderId: null,
      contactEmail: "",
      contactPhone: "",
    });
    setEditorOpen(true);
  };

  const startEdit = (
    p: Awaited<ReturnType<typeof apiClient.listProjects>>[number],
  ) => {
    setEditing({
      id: p.id,
      title: p.title,
      description: p.description ?? "",
      startDate: p.startDate
        ? new Date(p.startDate as unknown as string).toISOString().slice(0, 10)
        : "",
      endDate: p.endDate
        ? new Date(p.endDate as unknown as string).toISOString().slice(0, 10)
        : "",
      leaderId: p.leaderId ?? null,
      contactEmail: p.contactEmail ?? "",
      contactPhone: p.contactPhone ?? "",
    });
    setEditorOpen(true);
  };

  const submitEditor: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    if (!editing) return;
    upsertMutation.mutate({
      ...editing,
      startDate: editing.startDate
        ? new Date(editing.startDate).toISOString()
        : null,
      endDate: editing.endDate ? new Date(editing.endDate).toISOString() : null,
      leaderId: editing.leaderId || null,
      contactEmail: editing.contactEmail || null,
      contactPhone: editing.contactPhone || null,
    });
  };

  return (
    <main className="container max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="flex-1">
          <Input
            placeholder="Поиск по названию…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={startCreate}>Добавить проект</Button>
      </div>

      {isInitialLoading ? (
        <div className="text-muted-foreground">Загрузка…</div>
      ) : (
        <div className="overflow-x-auto border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead className="hidden md:table-cell">Описание</TableHead>
                <TableHead>Руководитель</TableHead>
                <TableHead className="hidden md:table-cell">Период</TableHead>
                <TableHead className="w-28">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(projects ?? []).map((p) => (
                <TableRow key={p.id} className="hover:bg-accent">
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-muted-foreground line-clamp-2">
                      {p.description ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell>{p.leader?.fullName ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {p.startDate
                      ? new Date(
                          p.startDate as unknown as string,
                        ).toLocaleDateString()
                      : "—"}{" "}
                    —{" "}
                    {p.endDate
                      ? new Date(
                          p.endDate as unknown as string,
                        ).toLocaleDateString()
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(p)}
                      >
                        Ред.
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            Удалить
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Удалить проект?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Действие необратимо. Подтвердите удаление.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <ShadAlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <Button
                              variant="destructive"
                              onClick={() =>
                                deleteMutation.mutate({ id: p.id })
                              }
                            >
                              Удалить
                            </Button>
                          </ShadAlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(projects ?? []).length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    Нет проектов
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={editorOpen}
        onOpenChange={(o) => {
          setEditorOpen(o);
          if (!o) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.id ? "Редактировать проект" : "Новый проект"}
            </DialogTitle>
            <DialogDescription>
              Заполните поля и сохраните изменения.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitEditor} className="space-y-3">
            <div className="space-y-1">
              <Label>Название *</Label>
              <Input
                required
                value={editing?.title ?? ""}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...(prev as any),
                    title: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Описание</Label>
              <Textarea
                value={editing?.description ?? ""}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...(prev as any),
                    description: e.target.value,
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Дата начала</Label>
                <Input
                  type="date"
                  value={editing?.startDate ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      startDate: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Дата окончания</Label>
                <Input
                  type="date"
                  value={editing?.endDate ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      endDate: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Руководитель</Label>
              <Select
                value={(editing?.leaderId as string | null) ?? "none"}
                onValueChange={(v) =>
                  setEditing((prev) => ({
                    ...(prev as any),
                    leaderId: v === "none" ? null : v,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Не выбран" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">—</SelectItem>
                  {(leaders ?? []).map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Email проекта</Label>
                <Input
                  type="email"
                  value={editing?.contactEmail ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      contactEmail: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Телефон проекта</Label>
                <Input
                  value={editing?.contactPhone ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      contactPhone: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
              >
                Отмена
              </Button>
              <Button type="submit" disabled={upsertMutation.isLoading}>
                {upsertMutation.isLoading ? "Сохранение…" : "Сохранить"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function LeadersPage() {
  useAuth({ required: true });
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 400);
  const { data: leaders, isInitialLoading } = useQuery(
    ["leaders", debounced],
    () => apiClient.listLeaders({ search: debounced }),
    { placeholderData: (prev) => prev },
  );
  const queryClient = useQueryClient();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<UpsertLeaderInput | null>(null);

  const [selectedLeaderId, setSelectedLeaderId] = useState<string | null>(null);
  const { data: selectedLeader } = useQuery(
    ["leader", selectedLeaderId],
    () => apiClient.getLeader({ id: selectedLeaderId! }),
    { enabled: !!selectedLeaderId },
  );

  const upsertMutation = useMutation(apiClient.upsertLeader, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaders"] });
      setEditorOpen(false);
      setEditing(null);
      toast({ title: "Сохранено" });
    },
    onError: (e: any) => {
      toast({
        title: "Ошибка",
        description: e?.message ?? "Не удалось сохранить",
      });
    },
  });

  const deleteMutation = useMutation(apiClient.deleteLeader, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaders"] });
      toast({ title: "Удалено" });
    },
    onError: (e: any) => {
      toast({
        title: "Ошибка",
        description: e?.message ?? "Не удалось удалить",
      });
    },
  });

  const startCreate = () => {
    setEditing({
      fullName: "",
      position: "",
      email: "",
      phone: "",
    });
    setEditorOpen(true);
  };

  const startEdit = (
    l: Awaited<ReturnType<typeof apiClient.listLeaders>>[number],
  ) => {
    setEditing({
      id: l.id,
      fullName: l.fullName,
      position: l.position ?? "",
      email: l.email ?? "",
      phone: l.phone ?? "",
    });
    setEditorOpen(true);
    setSelectedLeaderId(l.id);
  };

  const submitEditor: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    if (!editing) return;
    upsertMutation.mutate({
      ...editing,
      position: editing.position || null,
      email: editing.email || null,
      phone: editing.phone || null,
    });
  };

  return (
    <main className="container max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="flex-1">
          <Input
            placeholder="Поиск по ФИО…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={startCreate}>Добавить руководителя</Button>
      </div>

      {isInitialLoading ? (
        <div className="text-muted-foreground">Загрузка…</div>
      ) : (
        <div className="overflow-x-auto border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ФИО</TableHead>
                <TableHead className="hidden md:table-cell">
                  Должность
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="hidden md:table-cell">Телефон</TableHead>
                <TableHead className="w-28">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(leaders ?? []).map((l) => (
                <TableRow key={l.id} className="hover:bg-accent">
                  <TableCell className="font-medium">{l.fullName}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {l.position ?? "—"}
                  </TableCell>
                  <TableCell>{l.email ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {l.phone ?? "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(l)}
                      >
                        Ред.
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            Удалить
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Удалить руководителя?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Связанные проекты сохранятся, поле «Руководитель»
                              будет очищено.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <ShadAlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <Button
                              variant="destructive"
                              onClick={() =>
                                deleteMutation.mutate({ id: l.id })
                              }
                            >
                              Удалить
                            </Button>
                          </ShadAlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(leaders ?? []).length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    Нет руководителей
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={editorOpen}
        onOpenChange={(o) => {
          setEditorOpen(o);
          if (!o) {
            setEditing(null);
            setSelectedLeaderId(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.id
                ? "Редактировать руководителя"
                : "Новый руководитель"}
            </DialogTitle>
            <DialogDescription>
              Заполните поля и сохраните изменения.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitEditor} className="space-y-3">
            <div className="space-y-1">
              <Label>ФИО *</Label>
              <Input
                required
                value={editing?.fullName ?? ""}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...(prev as any),
                    fullName: e.target.value,
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Должность</Label>
                <Input
                  value={editing?.position ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      position: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={editing?.email ?? ""}
                  onChange={(e) =>
                    setEditing((prev) => ({
                      ...(prev as any),
                      email: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Телефон</Label>
              <Input
                value={editing?.phone ?? ""}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...(prev as any),
                    phone: e.target.value,
                  }))
                }
              />
            </div>

            {selectedLeader && (
              <>
                <Separator />
                <div>
                  <Label>Связанные проекты</Label>
                  <div className="mt-2 max-h-40 overflow-auto rounded-md border">
                    {selectedLeader.projects.length === 0 ? (
                      <div className="p-3 text-sm text-muted-foreground">
                        Нет проектов
                      </div>
                    ) : (
                      <ul className="p-2 text-sm">
                        {selectedLeader.projects.map((p) => (
                          <li key={p.id} className="py-1">
                            {p.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </>
            )}

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
              >
                Отмена
              </Button>
              <Button type="submit" disabled={upsertMutation.isLoading}>
                {upsertMutation.isLoading ? "Сохранение…" : "Сохранить"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function ContactsPage() {
  return (
    <main className="container max-w-3xl mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Контакты</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            По вопросам работы реестра обращайтесь к ответственным сотрудникам.
          </p>
          <div>
            <div className="font-medium">Отдел проектов</div>
            <div>
              Email:{" "}
              <a
                className="text-primary hover:underline"
                href="mailto:projects@cgu.example"
              >
                projects@cgu.example
              </a>
            </div>
            <div>
              Телефон:{" "}
              <a
                className="text-primary hover:underline"
                href="tel:+7-000-000-00-00"
              >
                +7 (000) 000-00-00
              </a>
            </div>
          </div>
          <div>
            <div className="font-medium">Сайт университета</div>
            <a
              className="text-primary hover:underline"
              href="https://priority2030.ru"
              target="_blank"
              rel="noreferrer"
            >
              Приоритет 2030
            </a>
          </div>
          <Separator />
          <div>
            Обратная связь:{" "}
            <a
              className="text-primary hover:underline"
              href="mailto:support@cgu.example"
            >
              Написать письмо
            </a>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="container max-w-3xl mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>О программе</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            «ЧГУ Проекты» — реестр проектов и их руководителей. Цель — упростить
            регистрацию, поиск и актуализацию информации о проектах
            университета.
          </p>
          <p>
            Инициатива связана с программой «Приоритет 2030». Подробнее на{" "}
            <a
              className="text-primary hover:underline"
              href="https://priority2030.ru"
              target="_blank"
              rel="noreferrer"
            >
              priority2030.ru
            </a>
            .
          </p>
          <p>Разделы «Контакты» и «О программе» доступны без авторизации.</p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/leaders" element={<LeadersPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </div>
        <footer className="border-t">
          <div className="container max-w-6xl mx-auto px-4 py-4 text-xs text-muted-foreground flex items-center justify-between">
            <span>© ЧГУ Проекты</span>
            <a
              className="hover:underline"
              href="https://priority2030.ru"
              target="_blank"
              rel="noreferrer"
            >
              Приоритет 2030
            </a>
          </div>
        </footer>
      </div>
    </Router>
  );
}
