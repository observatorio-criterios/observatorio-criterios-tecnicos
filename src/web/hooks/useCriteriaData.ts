import { useEffect, useState } from "react";
import { SERVICES } from "../../domain/catalog";
import { type Criterion, type ServiceDefinition } from "../../domain/criteria";
import { fetchRemoteCriteria, readCachedCriteria, type DataSource } from "../../data/remoteCriteria";
import { fetchRemoteServices, type ServicesSource } from "../../data/remoteServices";

export function useCriteriaData() {
  const [criteriaData, setCriteriaData] = useState<Record<string, Criterion[]>>(() => readCachedCriteria());
  const [services, setServices] = useState<ServiceDefinition[]>(SERVICES);
  const [dataSource, setDataSource] = useState<DataSource | "loading">("loading");
  const [servicesSource, setServicesSource] = useState<ServicesSource | "loading">("loading");
  const [dataFetchedAt, setDataFetchedAt] = useState<string | null>(null);
  const [dataUpdatedAt, setDataUpdatedAt] = useState<string | null>(null);

  const reload = (onDone?: (source: DataSource) => void) => {
    // Las dos lecturas van en paralelo: cada una tarda ~2,4 s en Apps Script.
    const servicesPromise = fetchRemoteServices();
    servicesPromise.then((r) => {
      setServices(r.services);
      setServicesSource(r.source);
    });
    fetchRemoteCriteria(servicesPromise.then((r) => r.services)).then((result) => {
      setCriteriaData(result.data);
      setDataSource(result.source);
      setDataFetchedAt(result.fetchedAt);
      setDataUpdatedAt(result.updatedAt);
      onDone?.(result.source);
    });
  };

  useEffect(() => {
    reload();
  }, []);

  return { criteriaData, setCriteriaData, services, dataSource, servicesSource, dataFetchedAt, dataUpdatedAt, reload };
}
