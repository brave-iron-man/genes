import React from "react";
import Metagenome from "./Metagenome";

let breadcrumb_obj = {
  microbial: ["菌群多样性组成谱分析"],
  functional: ["功能基因群落组成谱分析"],
  long_read_sequencing: ["三代全长群落组成谱分析"]
};

const Microbiome = () => {
  return (
    <div>
      <Metagenome
        {...{
          type: "MC",
          breadcrumb:
            breadcrumb_obj[
              location.pathname.split("/")[
                location.pathname.split("/").length - 1
              ]
            ]
        }}
      />
    </div>
  );
};

export default Microbiome;
