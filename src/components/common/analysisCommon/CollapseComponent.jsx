import React from "react";
import { Icon, Collapse } from "antd";
const { Panel } = Collapse;

const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang-SC-Bold,PingFang-SC",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "98%"
};

const CollapseComponent = props => {
  return (
    <Collapse
      bordered={false}
      defaultActiveKey={[]}
      expandIcon={({ isActive }) => (
        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
      )}
    >
      {props.collapseData &&
        props.collapseData.map((items, index) => {
          return (
            <Panel
              header={items.title}
              key={index + 1}
              style={customPanelStyle}
            >
              {items.content.graphic_annotation ? (
                <div>
                  <div
                    className="collapse-content-details"
                    style={{ marginBottom: "10px" }}
                  >
                    <span className="text-tips">i</span>图注：
                    {items.content.graphic_annotation}
                  </div>
                  <div className="collapse-content-details">
                    <span className="text-tips">i</span>表注：
                    {items.content.table_notes}
                  </div>
                </div>
              ) : (
                <div className="collapse-content-details">{items.content}</div>
              )}
            </Panel>
          );
        })}
    </Collapse>
  );
};

export default CollapseComponent;
