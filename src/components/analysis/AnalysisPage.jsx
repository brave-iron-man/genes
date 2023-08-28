import React, { useEffect, useState } from "react";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { Tabs, Menu, Modal, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import { toDirect } from "./OverView";
import { storageFn } from "../../utils/utils";
import { handleFetchGet } from "@/request/request";

const AnalysisPage = () => {
  const [visible, setVisible] = useState(false);
  const [analysis, setAnalysis] = useState({});
  const [platformFeatures, setPlatformFeatures] = useState([]);
  const [exampleOfResults, setExampleOfResults] = useState([]);
  const [alanysisProcess, setAlanysisProcess] = useState({});
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [dataSource, setDataSource] = useState({});

  useEffect(() => {
    let key =
        location.pathname.split("/")[location.pathname.split("/").length - 1],
      analysisObj = JSON.parse(sessionStorage.getItem("analysisObj"));
    handleFetchGet(
      `https://public.genescloud.cn/AnalysisDemo/${key}/data.json`
    ).then(res => {
      let dataSource = res.data;
      setDataSource(dataSource);
      setPlatformFeatures(dataSource.platformFeatures);
      setExampleOfResults(dataSource.exampleOfResults);
      setAlanysisProcess(dataSource.analysisProcess);
      setTitle(
        dataSource.exampleOfResults[0] && dataSource.exampleOfResults[0].title
      );
      setImage(
        dataSource.exampleOfResults[0] && dataSource.exampleOfResults[0].img
      );
      setAnalysis(analysisObj[key]);
    });
  }, []);

  const selectChange = value => {
    setTitle(dataSource.exampleOfResults[value.key].title);
    setImage(dataSource.exampleOfResults[value.key].img);
  };

  const getCase = id => {
    if (!storageFn("token")) {
      message.warning("请先登录！");
      return;
    }
    setVisible(true);
    toDirect(id, () => {
      setVisible(false);
    });
  };

  const handleCancel = () => {
    setVisible(false);
  };

  return (
    <div className="diversity-analysis">
      <header className="da-header">
        <BreadcrumbOwn breadcrumb={[analysis.app_name]} />
      </header>
      <section className="da-section">
        <img src={analysis.app_image} className="da-section-img" />
        <ul className="da-section-ul">
          <li className="das-ul-li1">
            <span className="das-ul-li1-title">{analysis.app_name}</span>
            <img
              src={require("../../image/new.png")}
              className={`das-ul-li1-new${
                analysis.new_or_old === "new" ? " inline-show" : " hide"
              }`}
            />
          </li>
          <li className="das-ul-li2">{analysis.app_description}</li>
          <li className="das-ul-li3">
            <span className="das-ul-li3-time">发布时间：</span>
            <span className="das-ul-li3-txt">{analysis.app_createtime}</span>
          </li>
          <li className="das-ul-li4">
            <div>
              <span className="das-ul-li4-version">最新版本：</span>
              <span className="das-ul-li4-txt">{analysis.app_version}</span>
            </div>
            <div style={{ display: "flex" }}>
              <div
                onClick={() => getCase(analysis.id)}
                className="das-ul-li4-btn1 linear-gradient-btn-hover"
              >
                获取示例
              </div>
            </div>
          </li>
        </ul>
      </section>
      <footer className="da-footer">
        <Tabs defaultActiveKey="1">
          <Tabs.TabPane
            tab={
              <span>
                <IconFont icon="icon-platform" style={{ marginRight: 5 }} />
                平台特点
              </span>
            }
            key="1"
          >
            <div className="da-footer-feature">
              {platformFeatures.map((item, index) => (
                <ul className="daf-feature-ul" key={item.title}>
                  <li className="daf-feature-ul-title">
                    {index + 1}. {item.title}
                  </li>
                  {item.children.map(val => (
                    <li className="daf-feature-ul-txt" key={val}>
                      {val}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={
              <span>
                <IconFont icon="icon-analysis1" style={{ marginRight: 5 }} />
                分析流程
              </span>
            }
            key="2"
          >
            <div className="da-footer-process">
              {alanysisProcess.content !== "" && (
                <p className="daf-process-title">{alanysisProcess.content}</p>
              )}
              <div className="daf-process-img">
                <img
                  src={`https://public.genescloud.cn/AnalysisDemo/images/${alanysisProcess.img}`}
                  style={{ width: "60%" }}
                />
              </div>
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={
              <span>
                <IconFont icon="icon-result" style={{ marginRight: 5 }} />
                结果示例
              </span>
            }
            key="3"
          >
            <div className="da-footer-example">
              <Menu
                onSelect={selectChange}
                defaultSelectedKeys={["0"]}
                mode="inline"
                className="daf-example-menu"
              >
                {exampleOfResults.map((item, index) => (
                  <Menu.Item key={index}>
                    <span>{item.title}</span>
                  </Menu.Item>
                ))}
              </Menu>
              <div className="daf-example-img">
                <div className="daf-example-item1">{title}</div>
                <img
                  src={`https://public.genescloud.cn/AnalysisDemo/images/${image}`}
                  className="daf-example-item2"
                />
              </div>
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={
              <span>
                <IconFont icon="icon-version" style={{ marginRight: 5 }} />
                版本记录
              </span>
            }
            key="4"
          >
            <div className="da-footer-record">
              <div className="daf-record-item1">
                版本：{analysis.app_version}
              </div>
              <div className="daf-record-item2">
                <span>更新时间：</span>
                <span>{analysis.app_createtime}</span>
              </div>
              <div className="daf-record-item3">
                <span>更新说明：</span>
                <span>暂无</span>
              </div>
            </div>
          </Tabs.TabPane>
        </Tabs>
      </footer>
      <Modal
        title="温馨提示"
        footer={null}
        visible={visible}
        onCancel={handleCancel}
      >
        <p>正在生成，请稍后......</p>
      </Modal>
    </div>
  );
};

export default AnalysisPage;
