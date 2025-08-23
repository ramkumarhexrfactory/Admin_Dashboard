// src/utils/logoMap.ts

import aalai from '../../assets/images/aalai2.png';
import aalai2 from '../../assets/images/aalai3.png';
import aalai4 from '../../assets/images/aalai4.png';
import dwinzo from '../../assets/images/Dwinzologo.png';
import marketplace from '../../assets/images/marketplace-dwinzo.png';
import iiot from '../../assets/images/IIOT.png';
import iot from '../../assets/images/IOT-dwinzo.png';
import logo from '../../assets/images/logo.png';
import grafana from '../../assets/images/Grafana.png';
import gitea from '../../assets/images/Gitea.png';
import jenkins from '../../assets/images/Jenkins.png';
import sonarqube from '../../assets/images/SonarQube.png';
import minio from '../../assets/images/Minio1.png';
import redis from '../../assets/images/Redis.png';
import mqtt from '../../assets/images/mqtt.png';
import influxdb from '../../assets/images/InfluxDB.png';
import buildarch from '../../assets/images/Buils-Arch.png';
import jira from '../../assets/images/Jira.png';
import confluence from '../../assets/images/Confluence.png';
import tajLogo from '../../assets/images/Taj-logo.png';
import prometheus from '../../assets/images/Prometheus.png';
import tajlogo1 from '../../assets/images/Taj-log1.png';
import realm from '../../assets/images/Realm.png'
import milestone from '../../assets/images/milestone.png'

// Fallback images
import defaultApp from '../../assets/images/pngwing.com.png';
import defaultTool from '../../assets/images/Earth-app.png';
import externalSite from '../../assets/images/externalSite.png';

export const logoMap = {
  aalai,
  aalai2,
  aalai4,
  dwinzo,
  marketplace,
  iiot,
  iot,
  logo,
  grafana,
  gitea,
  jenkins,
  sonarqube,
  minio,
  redis,
  mqtt,
  influxdb,
  buildarch,
  jira,
  confluence,
  taj: tajLogo,
  tajlogo1,
  prometheus,
  realm,
  milestone,

  // Fallbacks
  default: defaultApp, // Application default
  devopsDefault: defaultTool, // DevOps tools default
  externalDefault: externalSite, //  Corrected typo: exteral -> external
};