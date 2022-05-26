import React, { Component } from "react";
import { Icon, Select, Tooltip, message, Dropdown, Menu } from "antd";
import { IconFont } from "../IconFontComponent";
import api from "../../../fetch/bsaAnalysisApi";
import { handleFetchPostJson } from "../../../request/request";

const { Option } = Select;
const chapter_obj = {
  snpIndexCalculation: "5_snpIndex/5.1_snpIndexCalc-snpIndexCalc",
  snpIndexDistribution: "5_snpIndex/5.2_snpIndexPlot-snpIndexPlot",
  regionalAnalysisOfTargetTraits:
    "5_snpIndex/5.3_snpIndexTarget-snpIndexTarget",
  targetRegionGeneGo: "5_snpIndex/5.4_snpIndexTargetGo-snpIndexTargetGo",
  targetRegionGeneKegg: "5_snpIndex/5.5_snpIndexTargetKegg-snpIndexTargetKegg",
  edCalculation: "6_ed/6.1_edCalc-edCalc",
  edDistribution: "6_ed/6.2_edPlot-edPlot",
  edTarget: "6_ed/6.3_edTarget-edTarget",
  edTargetGo: "6_ed/6.4_edTargetGo-edTargetGo",
  edTargetKegg: "6_ed/6.5_edTargetKegg-edTargetKegg",
  gpsCalculation: "7_gps/7.1_gpsCalc-gpsCalc",
  gpsDistribution: "7_gps/7.2_gpsPlot-gpsPlot",
  gpsRegionalAnalysisOfTargetTraits: "7_gps/7.3_gpsTarget-gpsTarget",
  gpsTargetRegionGeneGo: "7_gps/7.4_gpsTargetGo-gpsTargetGo",
  gpsTargetRegionGeneKegg: "7_gps/7.5_gpsTargetKegg-gpsTargetKegg",
  mutMapCalculation: "8_mutmap/8.1_mutmapCalc-mutmapCalc",
  mutMapDistribution: "8_mutmap/8.2_mutmapPlot-mutmapPlot",
  mutMapTarget: "8_mutmap/8.3_mutmapTarget-mutmapTarget",
  mutMapTargetGo: "8_mutmap/8.4_mutmapTargetGo-mutmapTargetGo",
  mutMapTargetKegg: "8_mutmap/8.5_mutmapTargetKegg-mutmapTargetKegg",
  customCandidateArea: "9_targetRegion/9.1_targetRegion-targetRegion",
  customCandidateGo: "9_targetRegion/9.2_targetGo-targetGo",
  customCandidateKegg: "9_targetRegion/9.3_targetKegg-targetKegg",
  targetSitePrimer: "9_targetRegion/9.4_targetSitePrimer-targetSitePrimer",
  targetSequence: "9_targetRegion/9.5_targetSequence-targetSequence"
};

const exportArr = ["png", "pdf"];
const exportArrChart = ["png", "pdf", "svg"];

class BsaRecordComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      recordArr: ["origin"],
      spin: false
    };
    this.timeOut = null;
  }
  componentDidMount() {
    if (!this.props.recordDisabled) {
      this.getRecordData(this.props.project_id);
    }
  }

  getRecordData = project_id => {
    const chapter =
      chapter_obj[
        window.location.pathname.split("/")[
          window.location.pathname.split("/").length - 1
        ]
      ].split("-")[1];
    handleFetchPostJson(api.record_list, {
      project_id: project_id,
      chapter: chapter
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          recordArr: res.data.record_list
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  componentWillReceiveProps(props) {
    if (props.reRecord) {
      this.getRecordData(this.props.project_id);
    }
  }

  deleteClick = rnumber => {
    const obj =
      chapter_obj[
        window.location.pathname.split("/")[
          window.location.pathname.split("/").length - 1
        ]
      ];
    const chapter = obj.split("-")[1],
      long_chapter = obj.split("-")[0];
    handleFetchPostJson(api.del_record, {
      project_id: this.props.project_id,
      chapter: chapter,
      long_chapter: long_chapter,
      rnumber: rnumber
    }).then(res => {
      if (res.data.code === 2000) {
        message.success("删除成功");
        this.props.deleteCallback();
        this.getRecordData(this.props.project_id);
      } else {
        message.error(res.data.message);
      }
    });
  };

  reload = () => {
    this.setState({
      spin: true
    });
    this.timeOut = setTimeout(() => {
      this.setState({
        spin: false
      });
    }, 1000);
    this.getRecordData(this.props.project_id);
  };

  exportFile = type => {
    if (this.props.isChart) {
      this.props.exportFile(type);
    } else {
      window.location.href = this.props.download_file[`down_${type}`];
    }
  };

  render() {
    const {
      isReload,
      rnumber,
      deleteDisabled,
      isDownload,
      isChart,
      doubleGraph,
      recordDisabled,
      isGroup,
      groupArr,
      groupValue,
      chart_type
    } = this.props;
    const { recordArr, spin } = this.state;
    let export_arr = isChart ? exportArrChart : exportArr;
    const menu = (
      <Menu>
        {export_arr.map(item => (
          <Menu.Item key={item}>
            <a onClick={() => this.exportFile(item)}>下载 {item}</a>
          </Menu.Item>
        ))}
      </Menu>
    );

    const chartList = [
      {
        value: "bar",
        name: "柱状图"
      },
      {
        value: "factor",
        name: "因子图"
      }
    ];

    const menuChart = (
      <Menu>
        {chartList.map(item => (
          <Menu.Item key={item.value}>
            <div
              style={{
                textAlign: "center",
                color: chart_type === item.value ? "#1d6af2" : "inherit"
              }}
              onClick={() => {
                this.props.graphChange(item.value);
              }}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
    return (
      <div className="bsa-record-container">
        {recordDisabled ? null : (
          <div className="left-record-container">
            <div className="title">分析记录：</div>
            <div className="record-input-container">
              <Select
                value={rnumber}
                onChange={this.props.recordSelect}
                dropdownMatchSelectWidth={false}
              >
                {recordArr.map(item => {
                  return (
                    <Option value={item} key={item}>
                      {item == "origin" || deleteDisabled ? (
                        <span>{item}</span>
                      ) : (
                        <span>
                          {item}
                          <Icon
                            type="delete"
                            onClick={e => {
                              e.stopPropagation();
                              this.deleteClick(item);
                            }}
                            className="ar-component-delete"
                            style={{
                              color: "#53A9FF",
                              marginLeft: 20
                            }}
                          />
                        </span>
                      )}
                    </Option>
                  );
                })}
              </Select>
            </div>
          </div>
        )}

        {isGroup && (
          <div className="left-record-container">
            <div className="title">样本列表：</div>
            <div className="record-input-container">
              <Select
                value={groupValue}
                onChange={this.props.groupSelectMethod}
                dropdownMatchSelectWidth={false}
              >
                {groupArr &&
                  groupArr.map(item => {
                    return (
                      <Option value={item} key={item}>
                        {item}
                      </Option>
                    );
                  })}
              </Select>
            </div>
          </div>
        )}

        {isGroup == undefined && recordDisabled == true && (
          <div className="left-record-container"></div>
        )}

        <div
          className="right-reload-download-container"
          style={{ display: "flex" }}
        >
          {doubleGraph && (
            <Dropdown
              trigger={["click"]}
              overlay={menuChart}
              placement="bottomCenter"
              getPopupContainer={() => {
                return document.getElementById("asvOtu-chart");
              }}
            >
              <div
                id="asvOtu-chart"
                style={{
                  borderRadius: 2,
                  background: "rgb(240, 240, 240)",
                  display: "flex",
                  alignItems: "center",
                  height: 32,
                  width: 100,
                  justifyContent: "center",
                  cursor: "pointer",
                  marginRight: "20px"
                }}
              >
                <IconFont icon="icon-image" style={{ marginRight: "5px" }} />
                <span>{chart_type == "bar" ? "柱状图" : "因子图"}</span>
                <Icon type="down" style={{ marginBottom: -3, fontSize: 12 }} />
              </div>
            </Dropdown>
          )}

          {/* {isReload ? (
            <Tooltip placement="top" title="刷新分析记录号">
              <div className="sync-container">
                <Icon type="sync" spin={spin} onClick={this.reload} />
              </div>
            </Tooltip>
          ) : null} */}
          {isDownload ? (
            <Dropdown overlay={menu} placement="bottomCenter">
              <div
                style={{
                  display: "flex",
                  width: 32,
                  height: 32,
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer",
                  borderRadius: 2,
                  background: "#f0f0f0"
                }}
                className="picrust-other"
              >
                <IconFont icon="icon-download" />
              </div>
            </Dropdown>
          ) : null}
        </div>
      </div>
    );
  }
}

export default BsaRecordComponent;
