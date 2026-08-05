export const CONFIG = {
  "enemies": {
    "militia": {
      "name": "黄巾步卒",
      "hp": 64,
      "speed": 30,
      "reward": 9,
      "damage": 1,
      "radius": 8,
      "color": "#b85c38"
    },
    "runner": {
      "name": "轻骑斥候",
      "hp": 48,
      "speed": 48,
      "reward": 10,
      "damage": 1,
      "radius": 7,
      "color": "#d68c45"
    },
    "armor": {
      "name": "重甲刀兵",
      "hp": 190,
      "speed": 19,
      "reward": 18,
      "damage": 2,
      "radius": 10,
      "armor": 0.22,
      "color": "#596b78"
    },
    "swarm": {
      "name": "流寇",
      "hp": 32,
      "speed": 36,
      "reward": 6,
      "damage": 1,
      "radius": 6,
      "color": "#8d6a3f"
    },
    "boss": {
      "name": "黄巾渠帅",
      "hp": 780,
      "speed": 15,
      "reward": 100,
      "damage": 6,
      "radius": 15,
      "armor": 0.12,
      "color": "#7b2635"
    }
  },
  "towers": {
    "arrow": {
      "name": "神臂弓塔",
      "description": "射程远，优先攻击最接近阿斗的敌人。",
      "color": "#385f71",
      "levels": [
        {
          "cost": 45,
          "damage": 17,
          "range": 78,
          "cooldown": 0.62
        },
        {
          "cost": 62,
          "damage": 29,
          "range": 84,
          "cooldown": 0.56
        },
        {
          "cost": 92,
          "damage": 46,
          "range": 90,
          "cooldown": 0.5
        }
      ]
    },
    "spear": {
      "name": "龙枪营",
      "description": "近距离横扫，对目标周围造成范围伤害。",
      "color": "#8f3d2f",
      "levels": [
        {
          "cost": 58,
          "damage": 13,
          "range": 57,
          "cooldown": 0.92,
          "splash": 25
        },
        {
          "cost": 72,
          "damage": 22,
          "range": 61,
          "cooldown": 0.82,
          "splash": 28
        },
        {
          "cost": 105,
          "damage": 35,
          "range": 66,
          "cooldown": 0.72,
          "splash": 32
        }
      ]
    },
    "drum": {
      "name": "定军鼓",
      "description": "周期震鼓，降低范围内敌人的移动速度。",
      "color": "#a47b32",
      "levels": [
        {
          "cost": 52,
          "damage": 0,
          "range": 69,
          "cooldown": 1.25,
          "slow": 0.28,
          "slowDuration": 0.8
        },
        {
          "cost": 66,
          "damage": 0,
          "range": 75,
          "cooldown": 1.08,
          "slow": 0.38,
          "slowDuration": 0.95
        },
        {
          "cost": 96,
          "damage": 0,
          "range": 82,
          "cooldown": 0.92,
          "slow": 0.48,
          "slowDuration": 1.1
        }
      ]
    }
  },
  "progression": {
    "towerDamage": {
      "name": "军械改良",
      "description": "提高所有防御单位的伤害。",
      "costs": [
        80,
        180,
        360,
        650
      ],
      "values": [
        0,
        0.1,
        0.2,
        0.32,
        0.45
      ]
    },
    "heroSkill": {
      "name": "龙胆精进",
      "description": "提高赵云普攻与龙胆突袭伤害。",
      "costs": [
        90,
        200,
        390,
        700
      ],
      "values": [
        0,
        0.12,
        0.25,
        0.4,
        0.58
      ]
    },
    "baseHealth": {
      "name": "护主军阵",
      "description": "提高阿斗在每关中的生命上限。",
      "costs": [
        70,
        160,
        320,
        580
      ],
      "values": [
        0,
        2,
        4,
        7,
        10
      ]
    }
  },
  "levels": [
    {
      "id": 1,
      "name": "长坂初阵",
      "startCoins": 165,
      "baseHealth": 10,
      "reward": 70,
      "path": [
        [
          0,
          112
        ],
        [
          76,
          112
        ],
        [
          76,
          205
        ],
        [
          242,
          205
        ],
        [
          242,
          390
        ],
        [
          320,
          390
        ]
      ],
      "nodes": [
        [
          44,
          166
        ],
        [
          124,
          153
        ],
        [
          175,
          254
        ],
        [
          270,
          285
        ],
        [
          207,
          351
        ]
      ],
      "waves": [
        [
          {
            "enemy": "militia",
            "count": 7,
            "interval": 1.05,
            "delay": 0
          }
        ],
        [
          {
            "enemy": "swarm",
            "count": 9,
            "interval": 0.7,
            "delay": 2
          },
          {
            "enemy": "militia",
            "count": 4,
            "interval": 1,
            "delay": 5
          }
        ]
      ]
    },
    {
      "id": 2,
      "name": "疾骑探路",
      "startCoins": 175,
      "baseHealth": 10,
      "reward": 85,
      "path": [
        [
          0,
          95
        ],
        [
          115,
          95
        ],
        [
          115,
          255
        ],
        [
          245,
          255
        ],
        [
          245,
          405
        ],
        [
          320,
          405
        ]
      ],
      "nodes": [
        [
          58,
          149
        ],
        [
          166,
          133
        ],
        [
          70,
          245
        ],
        [
          180,
          307
        ],
        [
          283,
          340
        ]
      ],
      "waves": [
        [
          {
            "enemy": "militia",
            "count": 8,
            "interval": 0.9,
            "delay": 0
          },
          {
            "enemy": "runner",
            "count": 4,
            "interval": 1.1,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "runner",
            "count": 9,
            "interval": 0.65,
            "delay": 2
          }
        ]
      ]
    },
    {
      "id": 3,
      "name": "铁甲压境",
      "startCoins": 185,
      "baseHealth": 11,
      "reward": 100,
      "path": [
        [
          0,
          126
        ],
        [
          92,
          126
        ],
        [
          92,
          310
        ],
        [
          226,
          310
        ],
        [
          226,
          176
        ],
        [
          320,
          176
        ]
      ],
      "nodes": [
        [
          48,
          188
        ],
        [
          137,
          176
        ],
        [
          54,
          288
        ],
        [
          163,
          359
        ],
        [
          270,
          252
        ]
      ],
      "waves": [
        [
          {
            "enemy": "armor",
            "count": 5,
            "interval": 1.45,
            "delay": 0
          },
          {
            "enemy": "swarm",
            "count": 8,
            "interval": 0.55,
            "delay": 3
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 7,
            "interval": 1.25,
            "delay": 2
          },
          {
            "enemy": "runner",
            "count": 6,
            "interval": 0.7,
            "delay": 5
          }
        ]
      ]
    },
    {
      "id": 4,
      "name": "双折险道",
      "startCoins": 195,
      "baseHealth": 11,
      "reward": 120,
      "path": [
        [
          0,
          85
        ],
        [
          255,
          85
        ],
        [
          255,
          215
        ],
        [
          70,
          215
        ],
        [
          70,
          405
        ],
        [
          320,
          405
        ]
      ],
      "nodes": [
        [
          72,
          137
        ],
        [
          177,
          139
        ],
        [
          294,
          151
        ],
        [
          173,
          268
        ],
        [
          32,
          310
        ],
        [
          151,
          361
        ]
      ],
      "waves": [
        [
          {
            "enemy": "runner",
            "count": 10,
            "interval": 0.62,
            "delay": 0
          },
          {
            "enemy": "militia",
            "count": 8,
            "interval": 0.82,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 8,
            "interval": 1.1,
            "delay": 2
          },
          {
            "enemy": "swarm",
            "count": 12,
            "interval": 0.42,
            "delay": 5
          }
        ]
      ]
    },
    {
      "id": 5,
      "name": "流寇成群",
      "startCoins": 205,
      "baseHealth": 12,
      "reward": 145,
      "path": [
        [
          0,
          118
        ],
        [
          150,
          118
        ],
        [
          150,
          205
        ],
        [
          55,
          205
        ],
        [
          55,
          355
        ],
        [
          267,
          355
        ],
        [
          267,
          445
        ],
        [
          320,
          445
        ]
      ],
      "nodes": [
        [
          65,
          164
        ],
        [
          203,
          164
        ],
        [
          103,
          260
        ],
        [
          16,
          289
        ],
        [
          116,
          313
        ],
        [
          213,
          309
        ],
        [
          302,
          395
        ]
      ],
      "waves": [
        [
          {
            "enemy": "swarm",
            "count": 20,
            "interval": 0.34,
            "delay": 0
          }
        ],
        [
          {
            "enemy": "runner",
            "count": 10,
            "interval": 0.55,
            "delay": 1
          },
          {
            "enemy": "armor",
            "count": 7,
            "interval": 1.05,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "swarm",
            "count": 24,
            "interval": 0.3,
            "delay": 2
          }
        ]
      ]
    },
    {
      "id": 6,
      "name": "鼓角争鸣",
      "startCoins": 215,
      "baseHealth": 12,
      "reward": 170,
      "path": [
        [
          0,
          90
        ],
        [
          80,
          90
        ],
        [
          80,
          180
        ],
        [
          250,
          180
        ],
        [
          250,
          280
        ],
        [
          105,
          280
        ],
        [
          105,
          430
        ],
        [
          320,
          430
        ]
      ],
      "nodes": [
        [
          37,
          139
        ],
        [
          127,
          137
        ],
        [
          207,
          131
        ],
        [
          291,
          231
        ],
        [
          190,
          332
        ],
        [
          62,
          349
        ],
        [
          184,
          386
        ]
      ],
      "waves": [
        [
          {
            "enemy": "militia",
            "count": 12,
            "interval": 0.65,
            "delay": 0
          },
          {
            "enemy": "armor",
            "count": 6,
            "interval": 1.2,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "runner",
            "count": 14,
            "interval": 0.45,
            "delay": 1
          },
          {
            "enemy": "swarm",
            "count": 16,
            "interval": 0.35,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 10,
            "interval": 0.95,
            "delay": 2
          }
        ]
      ]
    },
    {
      "id": 7,
      "name": "重围七进",
      "startCoins": 225,
      "baseHealth": 13,
      "reward": 200,
      "path": [
        [
          0,
          150
        ],
        [
          62,
          150
        ],
        [
          62,
          75
        ],
        [
          275,
          75
        ],
        [
          275,
          245
        ],
        [
          145,
          245
        ],
        [
          145,
          400
        ],
        [
          320,
          400
        ]
      ],
      "nodes": [
        [
          23,
          100
        ],
        [
          116,
          126
        ],
        [
          205,
          124
        ],
        [
          310,
          169
        ],
        [
          221,
          294
        ],
        [
          96,
          322
        ],
        [
          225,
          357
        ]
      ],
      "waves": [
        [
          {
            "enemy": "armor",
            "count": 9,
            "interval": 0.95,
            "delay": 0
          },
          {
            "enemy": "runner",
            "count": 12,
            "interval": 0.44,
            "delay": 3
          }
        ],
        [
          {
            "enemy": "swarm",
            "count": 24,
            "interval": 0.28,
            "delay": 1
          },
          {
            "enemy": "militia",
            "count": 12,
            "interval": 0.65,
            "delay": 5
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 12,
            "interval": 0.85,
            "delay": 2
          },
          {
            "enemy": "runner",
            "count": 14,
            "interval": 0.4,
            "delay": 5
          }
        ]
      ]
    },
    {
      "id": 8,
      "name": "夜渡汉水",
      "startCoins": 235,
      "baseHealth": 13,
      "reward": 235,
      "path": [
        [
          0,
          80
        ],
        [
          230,
          80
        ],
        [
          230,
          170
        ],
        [
          50,
          170
        ],
        [
          50,
          275
        ],
        [
          270,
          275
        ],
        [
          270,
          420
        ],
        [
          320,
          420
        ]
      ],
      "nodes": [
        [
          64,
          124
        ],
        [
          150,
          123
        ],
        [
          278,
          127
        ],
        [
          112,
          221
        ],
        [
          198,
          223
        ],
        [
          20,
          341
        ],
        [
          180,
          330
        ],
        [
          307,
          347
        ]
      ],
      "waves": [
        [
          {
            "enemy": "runner",
            "count": 18,
            "interval": 0.35,
            "delay": 0
          },
          {
            "enemy": "armor",
            "count": 8,
            "interval": 1,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "militia",
            "count": 18,
            "interval": 0.5,
            "delay": 1
          },
          {
            "enemy": "swarm",
            "count": 24,
            "interval": 0.26,
            "delay": 4
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 14,
            "interval": 0.78,
            "delay": 2
          }
        ]
      ]
    },
    {
      "id": 9,
      "name": "孤军断后",
      "startCoins": 245,
      "baseHealth": 14,
      "reward": 280,
      "path": [
        [
          0,
          120
        ],
        [
          118,
          120
        ],
        [
          118,
          70
        ],
        [
          285,
          70
        ],
        [
          285,
          210
        ],
        [
          78,
          210
        ],
        [
          78,
          365
        ],
        [
          235,
          365
        ],
        [
          235,
          455
        ],
        [
          320,
          455
        ]
      ],
      "nodes": [
        [
          50,
          169
        ],
        [
          170,
          120
        ],
        [
          245,
          123
        ],
        [
          325,
          155
        ],
        [
          182,
          260
        ],
        [
          35,
          292
        ],
        [
          140,
          320
        ],
        [
          279,
          410
        ]
      ],
      "waves": [
        [
          {
            "enemy": "armor",
            "count": 12,
            "interval": 0.82,
            "delay": 0
          },
          {
            "enemy": "runner",
            "count": 18,
            "interval": 0.34,
            "delay": 3
          }
        ],
        [
          {
            "enemy": "swarm",
            "count": 30,
            "interval": 0.23,
            "delay": 1
          },
          {
            "enemy": "militia",
            "count": 18,
            "interval": 0.48,
            "delay": 5
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 16,
            "interval": 0.72,
            "delay": 2
          },
          {
            "enemy": "runner",
            "count": 20,
            "interval": 0.3,
            "delay": 5
          }
        ]
      ]
    },
    {
      "id": 10,
      "name": "渠帅决战",
      "startCoins": 260,
      "baseHealth": 15,
      "reward": 360,
      "path": [
        [
          0,
          90
        ],
        [
          270,
          90
        ],
        [
          270,
          185
        ],
        [
          45,
          185
        ],
        [
          45,
          285
        ],
        [
          245,
          285
        ],
        [
          245,
          390
        ],
        [
          90,
          390
        ],
        [
          90,
          470
        ],
        [
          320,
          470
        ]
      ],
      "nodes": [
        [
          70,
          137
        ],
        [
          165,
          137
        ],
        [
          305,
          137
        ],
        [
          112,
          235
        ],
        [
          194,
          235
        ],
        [
          286,
          338
        ],
        [
          171,
          340
        ],
        [
          43,
          430
        ],
        [
          191,
          435
        ]
      ],
      "waves": [
        [
          {
            "enemy": "runner",
            "count": 20,
            "interval": 0.3,
            "delay": 0
          },
          {
            "enemy": "armor",
            "count": 12,
            "interval": 0.78,
            "delay": 3
          }
        ],
        [
          {
            "enemy": "swarm",
            "count": 34,
            "interval": 0.21,
            "delay": 1
          },
          {
            "enemy": "militia",
            "count": 20,
            "interval": 0.42,
            "delay": 5
          }
        ],
        [
          {
            "enemy": "armor",
            "count": 14,
            "interval": 0.68,
            "delay": 1
          },
          {
            "enemy": "boss",
            "count": 1,
            "interval": 1,
            "delay": 8
          },
          {
            "enemy": "runner",
            "count": 14,
            "interval": 0.3,
            "delay": 10
          }
        ]
      ]
    }
  ]
};
